import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Calendar, MapPin, Users, User } from "lucide-react";
import { format } from "date-fns";

interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string;
  event_date: string;
  location: string;
  capacity: number;
  image_url: string | null;
  host_id: string;
  profiles: {
    full_name: string;
  };
}

interface Attendee {
  profiles: {
    full_name: string;
  };
}

const EventDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [hasRsvp, setHasRsvp] = useState(false);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id, user]);

  const fetchEventDetails = async () => {
    if (!id) return;

    setLoading(true);

    const { data: eventData, error: eventError } = await supabase
      .from("events")
      .select("*, profiles(full_name)")
      .eq("id", id)
      .single();

    if (eventError) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load event details",
      });
      navigate("/events");
      return;
    }

    setEvent(eventData);

    const { data: attendeeData } = await supabase
      .from("rsvps")
      .select("profiles(full_name)")
      .eq("event_id", id)
      .eq("status", "confirmed");

    if (attendeeData) {
      setAttendees(attendeeData as Attendee[]);
    }

    if (user) {
      const { data: rsvpData } = await supabase
        .from("rsvps")
        .select("id")
        .eq("event_id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      setHasRsvp(!!rsvpData);
    }

    setLoading(false);
  };

  const handleRsvp = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (!event) return;

    setRsvpLoading(true);

    if (hasRsvp) {
      const { error } = await supabase
        .from("rsvps")
        .delete()
        .eq("event_id", event.id)
        .eq("user_id", user.id);

      if (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to cancel RSVP",
        });
      } else {
        toast({
          title: "RSVP Cancelled",
          description: "You have cancelled your RSVP",
        });
        setHasRsvp(false);
        fetchEventDetails();
      }
    } else {
      if (attendees.length >= event.capacity) {
        toast({
          variant: "destructive",
          title: "Event Full",
          description: "This event has reached capacity",
        });
        setRsvpLoading(false);
        return;
      }

      const { error } = await supabase.from("rsvps").insert({
        event_id: event.id,
        user_id: user.id,
        status: "confirmed",
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to RSVP",
        });
      } else {
        toast({
          title: "RSVP Confirmed!",
          description: "You're registered for this event",
        });
        setHasRsvp(true);
        fetchEventDetails();
      }
    }

    setRsvpLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Event not found</p>
        </div>
      </div>
    );
  }

  const isHost = user?.id === event.host_id;
  const spotsLeft = event.capacity - attendees.length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-video bg-gradient-hero rounded-lg overflow-hidden mb-6">
            {event.image_url ? (
              <img
                src={event.image_url}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Calendar className="h-24 w-24 text-primary-foreground/50" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Badge className="mb-2 capitalize">{event.category}</Badge>
                    <h1 className="text-4xl font-bold mb-2">{event.title}</h1>
                    <p className="text-muted-foreground">
                      Hosted by {event.profiles.full_name}
                    </p>
                  </div>
                </div>

                {event.description && (
                  <p className="text-foreground whitespace-pre-wrap">{event.description}</p>
                )}
              </div>

              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Attendees ({attendees.length}/{event.capacity})
                  </h2>
                </CardHeader>
                <CardContent>
                  {attendees.length === 0 ? (
                    <p className="text-muted-foreground">No attendees yet. Be the first!</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {attendees.map((attendee, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              <User className="h-4 w-4" />
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">{attendee.profiles.full_name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Date & Time</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(event.event_date), "EEEE, MMMM dd, yyyy")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(event.event_date), "h:mm a")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Capacity</p>
                      <p className="text-sm text-muted-foreground">
                        {spotsLeft > 0 ? `${spotsLeft} spots remaining` : "Event is full"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {!isHost && (
                <Button
                  onClick={handleRsvp}
                  disabled={rsvpLoading || (spotsLeft === 0 && !hasRsvp)}
                  className="w-full"
                  variant={hasRsvp ? "outline" : "default"}
                >
                  {rsvpLoading
                    ? "Processing..."
                    : hasRsvp
                    ? "Cancel RSVP"
                    : spotsLeft === 0
                    ? "Event Full"
                    : "RSVP Now"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EventDetail;
