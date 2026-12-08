import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { RootLayout } from './layouts/root-layout';
import { ProtectedRoute } from '../shared/routing/protected-route';
import { PublicOnlyRoute } from '../shared/routing/public-only-route';
import { RequireRole } from '../shared/routing/require-role';
import { RouteErrorPage } from '../shared/routing/route-error-page';
import { NotFoundPage } from '../pages/not-found-page';
import HomePage from '../pages/home-page';
import { patientRoutes } from '../features/patients';
import { doctorRoutes } from '../features/doctors';
import { appointmentRoutes } from '../features/appointments';
import { medicalRecordRoutes } from '../features/medical-records';
import { userRoutes } from '../features/users';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                path: 'login',
                lazy: () =>
                  import('../features/auth/pages/login-page').then((m) => ({
                    Component: m.default,
                  })),
              },
            ],
          },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <HomePage /> },

              {
                element: <RequireRole roles={['ADMIN']} />,
                children: [...userRoutes],
              },

              {
                element: (
                  <RequireRole roles={['ADMIN', 'RECEPTIONIST', 'DOCTOR']} />
                ),
                children: [...patientRoutes],
              },

              {
                element: <RequireRole roles={['ADMIN']} />,
                children: [...doctorRoutes],
              },

              {
                element: (
                  <RequireRole roles={['ADMIN', 'RECEPTIONIST', 'DOCTOR']} />
                ),
                children: [...appointmentRoutes],
              },

              {
                element: <RequireRole roles={['DOCTOR']} />,
                children: [...medicalRecordRoutes],
              },
            ],
          },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
