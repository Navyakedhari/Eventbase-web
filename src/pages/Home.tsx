import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { Calendar, Users, MapPin } from "lucide-react";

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

const Home = () => {
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("is_public", true)
      .gte("event_date", new Date().toISOString())
      .order("event_date", { ascending: true })
      .limit(6);

    if (!error && data) {
      const eventsWithRsvp = await Promise.all(
        data.map(async (event) => {
          const { count } = await supabase
            .from("rsvps")
            .select("*", { count: "exact", head: true })
            .eq("event_id", event.id)
            .eq("status", "confirmed");
          
          return { ...event, rsvp_count: count || 0 };
        })
      );
      setFeaturedEvents(eventsWithRsvp);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            {/* title subtitle removed logo */}
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover & Create Amazing Events
            </h1>
            <p className="text-lg md:text-xl mb-8 text-primary-foreground/90">
              Join thousands of people connecting through memorable experiences. 
              Create, manage, and attend events all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/events">
                <Button size="lg" variant="secondary" className="gap-2">
                  <Calendar className="h-5 w-5" />
                  Browse Events
                </Button>
              </Link>
              <Link to="/create-event">
                {/* Use secondary variant for better contrast on the hero background */}
                <Button size="lg" variant="secondary" className="gap-2">
                  Create Event
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_100%)]" />
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Easy Event Creation</h3>
              <p className="text-muted-foreground">
                Create and customize events in minutes with our intuitive interface
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart RSVP Management</h3>
              <p className="text-muted-foreground">
                Track attendees and manage capacity effortlessly
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Find Local Events</h3>
              <p className="text-muted-foreground">
                Discover exciting events happening in your area
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">Featured Events</h2>
                <p className="text-muted-foreground">Check out what's happening soon</p>
              </div>
              <Link to="/events">
                <Button variant="outline">View All</Button>
              </Link>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading events...</p>
              </div>
            ) : featuredEvents.length === 0 ? (
              <div className="text-center py-12 bg-muted/30 rounded-lg">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No events available yet</p>
                <Link to="/create-event">
                  <Button>Create the First Event</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredEvents.map((event) => (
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
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Create Your Event?
            </h2>
            <p className="text-lg mb-8 text-primary-foreground/90">
              Start connecting with your community today. It's free and easy to get started.
            </p>
            <Link to="/create-event">
              <Button size="lg" variant="secondary" className="gap-2">
                <Calendar className="h-5 w-5" />
                Create Your First Event
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
