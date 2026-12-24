import { EventDetailPage } from "../components/EventDetailPage";
import { EventsPage } from "../components/EventsPage";

const EventRouter = [
  {
    path: "events", // /dashboard/events
    element: <EventsPage />,
  },
  {
    path: "events/:eventId", // /dashboard/events/:id  (single event; also the notification link)
    element: <EventDetailPage />,
  },
];

export default EventRouter;