import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string;
  event_date: string;
  location: string;
  capacity: number;
  image_url: string | null;
  rsvp_count?: number;
}

const MyEvents = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hostedEvents, setHostedEvents] = useState<Event[]>([]);
  const [attendingEvents, setAttendingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchMyEvents();
  }, [user, navigate]);

  const fetchMyEvents = async () => {
    if (!user) return;

    setLoading(true);

    const { data: hosted, error: hostedError } = await supabase
      .from("events")
      .select("*")
      .eq("host_id", user.id)
      .order("event_date", { ascending: true });

    if (!hostedError && hosted) {
      const hostedWithRsvp = await Promise.all(
        hosted.map(async (event) => {
          const { count } = await supabase
            .from("rsvps")
            .select("*", { count: "exact", head: true })
            .eq("event_id", event.id)
            .eq("status", "confirmed");
          
          return { ...event, rsvp_count: count || 0 };
        })
      );
      setHostedEvents(hostedWithRsvp);
    }

    const { data: rsvps, error: rsvpsError } = await supabase
      .from("rsvps")
      .select("event_id")
      .eq("user_id", user.id)
      .eq("status", "confirmed");

    if (!rsvpsError && rsvps && rsvps.length > 0) {
      const eventIds = rsvps.map((r) => r.event_id);
      const { data: attending, error: attendingError } = await supabase
        .from("events")
        .select("*")
        .in("id", eventIds)
        .order("event_date", { ascending: true });

      if (!attendingError && attending) {
        const attendingWithRsvp = await Promise.all(
          attending.map(async (event) => {
            const { count } = await supabase
              .from("rsvps")
              .select("*", { count: "exact", head: true })
              .eq("event_id", event.id)
              .eq("status", "confirmed");
            
            return { ...event, rsvp_count: count || 0 };
          })
        );
        setAttendingEvents(attendingWithRsvp);
      }
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">My Events</h1>
              <p className="text-muted-foreground">Manage your hosted and attending events</p>
            </div>
            <Button onClick={() => navigate("/create-event")} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          </div>

          <Tabs defaultValue="hosting" className="w-full">
            <TabsList>
              <TabsTrigger value="hosting">Hosting ({hostedEvents.length})</TabsTrigger>
              <TabsTrigger value="attending">Attending ({attendingEvents.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="hosting" className="mt-6">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading events...</p>
                </div>
              ) : hostedEvents.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">You haven't created any events yet</p>
                  <Button onClick={() => navigate("/create-event")}>Create Your First Event</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hostedEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      description={event.description}
                      category={event.category}
                      eventDate={event.event_date}
                      location={event.location}
                      capacity={event.capacity}
                      imageUrl={event.image_url}
                      rsvpCount={event.rsvp_count}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="attending" className="mt-6">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading events...</p>
                </div>
              ) : attendingEvents.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">You haven't RSVP'd to any events yet</p>
                  <Button onClick={() => navigate("/events")}>Browse Events</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {attendingEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      description={event.description}
                      category={event.category}
                      eventDate={event.event_date}
                      location={event.location}
                      capacity={event.capacity}
                      imageUrl={event.image_url}
                      rsvpCount={event.rsvp_count}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default MyEvents;
