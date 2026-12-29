// src/pages/Dashboard/routes/DashboardRoutes.tsx
import ProtectedRoute from "../../../routes/ProtectedRoute";
import DashboardLayout from "../components/DashboardLayout";
import SubjectsRouter from "../Notes/router/SubjectsRoutes";
import SettingsRoutes from "../settings/routes/settingsRoutes";
import Notifications from "../notifications/Notifications";
import DashboardMainHome from "../DashboardHome/components/DashboardMainHome";
import EventsRouter from "../Events/routes/eventRoutes";
import { Analytics } from "../Charts/analytics";
import CommunityRouter from "../Community/routes/communityRoutes";
// import ProjectsWrapper from "../projects/ProjectsWrapper";
import LibraryRouter from "../Library/routes/libraryRoutes";
import ProjectRouter from "../projects/routes/ProjectRoutes";
import { CampusConnectWrapper } from "../campus-connect/components/CampusConnectWrapper";

const DashboardRoutes = [
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true, // /dashboard
        element: <DashboardMainHome />,
      },
      {
        path: "notifications", // /dashboard/projects
        element: <Notifications />,
      },
      // {
      //   path: "projects", // /dashboard/projects
      //   element: <ProjectsWrapper />,
      // },
      ...SubjectsRouter,
      ...LibraryRouter,
      ...ProjectRouter,
      ...SettingsRoutes,
      ...EventsRouter,
      ...CommunityRouter,
      {
        path: "analytics", // /dashboard/analytics
        element: <Analytics />,
      },
      {
        path: "CampusConnect", // /dashboard/campus-connect
        element: <CampusConnectWrapper />,
      },
    ],
  },
];

export default DashboardRoutes;