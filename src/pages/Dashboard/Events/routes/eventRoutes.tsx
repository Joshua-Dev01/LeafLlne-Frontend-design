import { EventsPage } from "../components/EventsPage";

const EventRouter = [
  {
    path: "events", // /dashboard/events
    element: <EventsPage />,
  },
  {
    path: "events/:eventId", // /dashboard/events/:id  (opens the event; also the notification link)
    element: <EventsPage />,
  },
];

export default EventRouter;
