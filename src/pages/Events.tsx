import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string;
  // ISO timestamp used by EventCard for formatting
  event_date: string;
  // separate date/time fields for readability in the mock data
  date?: string;
  time?: string;
  location: string;
  capacity?: number;
  image_url?: string | null;
  rsvp_count?: number;
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  // categories used by tabs (capitalized for UX)
  const categories = ["All", "Food", "Conference", "Workshop", "Meetup", "Social", "Sports", "Arts", "Music", "Other"];

  // --- Mock events data (nearby/sample events) ---
  const eventsData: Event[] = [
    {
      id: "1",
      title: "Street Food Carnival",
      description: "A celebration of the best street food vendors in the city.",
      category: "Food",
      date: "2025-12-05",
      time: "18:00",
      event_date: new Date("2025-12-05T18:00:00").toISOString(),
      location: "Central Park",
      capacity: 500,
      image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=5d3f8b7b9a1c6c1f0d2a",
    },
    {
      id: "2",
      title: "Hyderabad Biryani Festival",
      description: "Taste authentic Hyderabadi biryani from top chefs and vendors.",
      category: "Food",
      date: "2025-12-12",
      time: "13:00",
      event_date: new Date("2025-12-12T13:00:00").toISOString(),
      location: "NTR Grounds",
      capacity: 800,
      image_url: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=bb8e6a9a6f3a4f6e3c2a",
    },
    {
      id: "3",
      title: "Food Truck Fiesta",
      description: "Weekend lineup of food trucks, live music, and family fun.",
      category: "Food",
      date: "2025-12-20",
      time: "12:00",
      event_date: new Date("2025-12-20T12:00:00").toISOString(),
      location: "Pier 7",
      capacity: 400,
      image_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRE8UgiaCTclMUHhNv2C21rl1b8e40NEyZlIQ&s",
    },
    {
      id: "4",
      title: "React Summit 2025",
      description: "A conference for React enthusiasts with talks and workshops.",
      category: "Conference",
      date: "2026-01-15",
      time: "09:00",
      event_date: new Date("2026-01-15T09:00:00").toISOString(),
      location: "Convention Center",
      capacity: 1200,
      image_url: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=6c8f08b9b6d5c9e3c4d7",
    },
    {
      id: "5",
      title: "Design Thinking Workshop",
      description: "Hands-on workshop to prototype user-centered designs.",
      category: "Workshop",
      date: "2025-11-30",
      time: "10:00",
      event_date: new Date("2025-11-30T10:00:00").toISOString(),
      location: "Studio 21",
      capacity: 40,
      image_url: "https://www.innovationtraining.org/storage/2016/12/design-thinking-training-process.jpg",
    },
    {
      id: "6",
      title: "Live Jazz Night",
      description: "An evening of live jazz with local artists.",
      category: "Music",
      date: "2025-12-02",
      time: "20:00",
      event_date: new Date("2025-12-02T20:00:00").toISOString(),
      location: "Blue Note Club",
      capacity: 200,
      image_url: "https://img.freepik.com/premium-vector/live-jazz-music-night-neon_77399-627.jpg",
    },
    {
      id: "7",
      title: "Startup Founders Meetup",
      description: "Monthly meetup for local founders to network and share stories.",
      category: "Meetup",
      date: "2025-12-08",
      time: "18:30",
      event_date: new Date("2025-12-08T18:30:00").toISOString(),
      location: "CoWork Hub",
      capacity: 120,
      image_url: "https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=2,background=white,quality=75,width=400,height=400/event-covers/hn/3475b7d3-a1a4-4788-893a-978a74235898",
    },
    {
      id: "8",
      title: "Community Marathon",
      description: "A 10k charity run open to all fitness levels.",
      category: "Sports",
      date: "2025-12-14",
      time: "06:00",
      event_date: new Date("2025-12-14T06:00:00").toISOString(),
      location: "Riverside Track",
      capacity: 2000,
      image_url: "https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=7f0e4c2d5d6b1a3c4e5f",
    },
    {
      id: "9",
      title: "Open Air Art Fair",
      description: "Local artists showcase paintings, sculptures, and installations.",
      category: "Arts",
      date: "2025-12-18",
      time: "11:00",
      event_date: new Date("2025-12-18T11:00:00").toISOString(),
      location: "Old Town Square",
      capacity: 600,
      image_url: "https://images.unsplash.com/photo-1496318447583-f524534e9ce1?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=5c6b7d8a9f1e2d3c4b5a",
    },
    {
      id: "10",
      title: "Indie Bands Night",
      description: "New indie bands perform live with local food stalls.",
      category: "Music",
      date: "2025-12-22",
      time: "19:30",
      event_date: new Date("2025-12-22T19:30:00").toISOString(),
      location: "Warehouse Stage",
      capacity: 350,
      image_url: "https://www.shaadidukaan.com/vogue/wp-content/uploads/2019/08/live-bands-india.jpg",
    },
    {
      id: "11",
      title: "Community Mixer",
      description: "A relaxed social mixer to meet neighbors, enjoy light drinks, and make new friends.",
      category: "Social",
      date: "2025-12-09",
      time: "19:00",
      event_date: new Date("2025-12-09T19:00:00").toISOString(),
      location: "Riverfront Lounge",
      capacity: 150,
      image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=abc123",
    },
    {
      id: "12",
      title: "AI for Product Workshop",
      description: "Hands-on workshop exploring AI-driven product features and prototyping.",
      category: "Workshop",
      date: "2025-12-03",
      time: "14:00",
      event_date: new Date("2025-12-03T14:00:00").toISOString(),
      location: "Lab X",
      capacity: 30,
      image_url: "https://d3f1iyfxxz8i1e.cloudfront.net/courses/course_image/dfde413c13b3.png",
    },
    {
      id: "13",
      title: "Photography Basics Workshop",
      description: "Learn camera basics and composition in this beginner-friendly workshop.",
      category: "Workshop",
      date: "2026-01-10",
      time: "11:00",
      event_date: new Date("2026-01-10T11:00:00").toISOString(),
      location: "Photo Studio",
      capacity: 25,
      image_url: "https://images.unsplash.com/photo-1511765224389-37f0e77cf0eb?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=bb22cc33",
    },
    {
      id: "14",
      title: "Culinary Skills Workshop",
      description: "A practical cooking workshop focusing on essential culinary techniques.",
      category: "Workshop",
      date: "2025-12-28",
      time: "16:00",
      event_date: new Date("2025-12-28T16:00:00").toISOString(),
      location: "Culinary School",
      capacity: 40,
      image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=cc33dd44",
    },
    {
      id: "15",
      title: "Design Community Meetup",
      description: "Local designers gather to show work and discuss trends.",
      category: "Meetup",
      date: "2025-12-11",
      time: "18:00",
      event_date: new Date("2025-12-11T18:00:00").toISOString(),
      location: "Design Hub",
      capacity: 80,
      image_url: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=dd44ee55",
    },
    {
      id: "16",
      title: "Remote Developers Meetup",
      description: "An online meetup for remote developers to swap tips and job leads.",
      category: "Meetup",
      date: "2025-12-15",
      time: "19:00",
      event_date: new Date("2025-12-15T19:00:00").toISOString(),
      location: "Virtual - Zoom",
      capacity: 300,
      image_url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR32X9hxb1JDIQugO7NLRM9js7YIde6Ar2Vyg&s",
    },
    {
      id: "17",
      title: "Women in Tech Meetup",
      description: "A supportive meetup for women in technology to network and mentor.",
      category: "Meetup",
      date: "2026-01-05",
      time: "17:30",
      event_date: new Date("2026-01-05T17:30:00").toISOString(),
      location: "Community Center",
      capacity: 150,
      image_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=ff667788",
    },
    {
      id: "18",
      title: "Book Club Evening",
      description: "Discuss this month's book selection over light refreshments.",
      category: "Social",
      date: "2025-11-29",
      time: "19:30",
      event_date: new Date("2025-11-29T19:30:00").toISOString(),
      location: "Library Cafe",
      capacity: 40,
      image_url: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=11223344",
    },
    {
      id: "19",
      title: "Board Games Night",
      description: "Bring your favorite board games for a casual competitive night.",
      category: "Social",
      date: "2025-12-06",
      time: "18:00",
      event_date: new Date("2025-12-06T18:00:00").toISOString(),
      location: "Geek Tavern",
      capacity: 60,
      image_url: "https://dropinblog.net/cdn-cgi/image/fit=scale-down,width=700/34241432/files/featured/Family-Game-Night.png",
    },
    {
      id: "20",
      title: "Holiday Networking Social",
      description: "Seasonal networking event with drinks and light appetizers.",
      category: "Social",
      date: "2025-12-21",
      time: "19:00",
      event_date: new Date("2025-12-21T19:00:00").toISOString(),
      location: "Hotel Grand Ballroom",
      capacity: 250,
      image_url: "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=33445566",
    },
    {
      id: "21",
      title: "Weekend Cycling Group",
      description: "Group rides of varying length for all fitness levels.",
      category: "Sports",
      date: "2025-12-07",
      time: "07:00",
      event_date: new Date("2025-12-07T07:00:00").toISOString(),
      location: "Greenway Trail",
      capacity: 100,
      image_url: "https://media.istockphoto.com/id/1162181083/photo/cyclists-out-racing-along-country-lanes-in-the-mountains.jpg?s=612x612&w=0&k=20&c=WH-foMwc8b7qzd8nkrIkd1r8l4myCH0JTju07ztgPL8=",
    },
    {
      id: "22",
      title: "Community Soccer Match",
      description: "Friendly matches between neighborhood teams.",
      category: "Sports",
      date: "2025-12-13",
      time: "15:00",
      event_date: new Date("2025-12-13T15:00:00").toISOString(),
      location: "Stadium Field",
      capacity: 500,
      image_url: "https://images.unsplash.com/photo-1509223197845-458d87318791?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=55667788",
    },
    {
      id: "23",
      title: "Yoga in the Park",
      description: "Morning yoga sessions suitable for beginners and regulars.",
      category: "Sports",
      date: "2025-12-01",
      time: "08:00",
      event_date: new Date("2025-12-01T08:00:00").toISOString(),
      location: "Sunrise Park",
      capacity: 80,
      image_url: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=66778899",
    },
    {
      id: "24",
      title: "Sculpture Workshop",
      description: "Hands-on sculpture techniques with clay and mixed media.",
      category: "Arts",
      date: "2025-12-09",
      time: "10:00",
      event_date: new Date("2025-12-09T10:00:00").toISOString(),
      location: "Art Studio",
      capacity: 30,
      image_url: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=77889900",
    },
    {
      id: "25",
      title: "Photography Exhibition",
      description: "Exhibition featuring emerging local photographers.",
      category: "Arts",
      date: "2026-01-20",
      time: "18:00",
      event_date: new Date("2026-01-20T18:00:00").toISOString(),
      location: "Gallery 5",
      capacity: 200,
      image_url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=88990011",
    },
    {
      id: "26",
      title: "Open Mic Poetry",
      description: "An intimate evening of spoken word and poetry readings.",
      category: "Arts",
      date: "2025-12-04",
      time: "19:00",
      event_date: new Date("2025-12-04T19:00:00").toISOString(),
      location: "Cafe Verse",
      capacity: 70,
      image_url: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=99001122",
    },
    {
      id: "27",
      title: "Classical Evening",
      description: "A night of classical chamber music performed by local ensembles.",
      category: "Music",
      date: "2025-12-16",
      time: "19:00",
      event_date: new Date("2025-12-16T19:00:00").toISOString(),
      location: "Symphony Hall",
      capacity: 500,
      image_url: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=aa223344",
    },
    {
      id: "28",
      title: "EDM Night",
      description: "High-energy electronic music night with guest DJs.",
      category: "Music",
      date: "2025-12-30",
      time: "22:00",
      event_date: new Date("2025-12-30T22:00:00").toISOString(),
      location: "Club Pulse",
      capacity: 800,
      image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=bb334455",
    },
    {
      id: "29",
      title: "Acoustic Coffeehouse",
      description: "Cozy acoustic sets paired with coffee and pastries.",
      category: "Music",
      date: "2025-12-10",
      time: "17:00",
      event_date: new Date("2025-12-10T17:00:00").toISOString(),
      location: "Bean & Strings",
      capacity: 60,
      image_url: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=cc445566",
    },
    {
      id: "30",
      title: "Charity Bake Sale",
      description: "Baked goods fundraiser for the local shelter.",
      category: "Other",
      date: "2025-12-02",
      time: "09:00",
      event_date: new Date("2025-12-02T09:00:00").toISOString(),
      location: "Community Hall",
      capacity: 200,
      image_url: "https://media.istockphoto.com/id/535963477/photo/bake-sale-cupcake.jpg?s=612x612&w=0&k=20&c=h0eWOtbToCv7W4H2l89kClRtZEDjQ2vu1DYtZ_kEJSY=",
    },
    {
      id: "31",
      title: "Startup Pitch Night",
      description: "Local startups pitch to an audience of investors and mentors.",
      category: "Other",
      date: "2026-01-18",
      time: "18:30",
      event_date: new Date("2026-01-18T18:30:00").toISOString(),
      location: "Innovation Hub",
      capacity: 120,
      image_url: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=ee667788",
    },
    {
      id: "32",
      title: "Pop-up Flea Market",
      description: "Vendors, crafts, and vintage finds at a weekend pop-up market.",
      category: "Other",
      date: "2025-12-19",
      time: "10:00",
      event_date: new Date("2025-12-19T10:00:00").toISOString(),
      location: "Market Square",
      capacity: 400,
      image_url: "https://live.staticflickr.com/2820/13768472353_927fa28939_b.jpg",
    },
  ];

  // Initialize with mock events data and run filter on changes
  useEffect(() => {
    // Simulate loading and then set mock data
    setLoading(true);
    // In a real app we'd fetch from Supabase; here we use the mock dataset
    setEvents(eventsData);
    setLoading(false);
  }, []);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, selectedCategory, events]);

  const filterEvents = () => {
    let filtered = events;

    if (selectedCategory && selectedCategory.toLowerCase() !== "all") {
      filtered = filtered.filter((event) => event.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Browse Events</h1>
            <p className="text-muted-foreground">Discover exciting events happening near you</p>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events by title or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
            <TabsList className="w-full justify-start overflow-x-auto">
              {categories.map((category) => (
                <TabsTrigger key={category} value={category} className="capitalize">
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading events...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No events found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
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
      </main>
    </div>
  );
};

export default Events;
