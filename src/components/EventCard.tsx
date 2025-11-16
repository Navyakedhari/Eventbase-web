import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";

interface EventCardProps {
  id: string;
  title: string;
  description: string | null;
  category: string;
  eventDate: string;
  location: string;
  capacity: number;
  imageUrl?: string | null;
  rsvpCount?: number;
}

const EventCard = ({
  id,
  title,
  description,
  category,
  eventDate,
  location,
  capacity,
  imageUrl,
  rsvpCount = 0,
}: EventCardProps) => {
  const spotsLeft = capacity - rsvpCount;
  
  return (
    <Link to={`/events/${id}`}>
      <Card className="overflow-hidden hover:shadow-medium transition-shadow cursor-pointer h-full group">
        <div className="aspect-video bg-gradient-hero relative overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Calendar className="h-16 w-16 text-primary-foreground/50" />
            </div>
          )}
          <Badge className="absolute top-3 right-3 capitalize">{category}</Badge>
        </div>
        <CardContent className="p-4 space-y-2">
          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(eventDate), "MMM dd, yyyy • h:mm a")}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="line-clamp-1">{location}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {rsvpCount} attending
            </span>
          </div>
          {spotsLeft > 0 ? (
            <Badge variant="outline" className="text-success border-success">
              {spotsLeft} spots left
            </Badge>
          ) : (
            <Badge variant="outline" className="text-destructive border-destructive">
              Full
            </Badge>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
};

export default EventCard;
