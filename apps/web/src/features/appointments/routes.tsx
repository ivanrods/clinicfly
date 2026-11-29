import type { RouteObject } from 'react-router-dom';

export const appointmentRoutes: RouteObject[] = [
  {
    path: 'appointments',
    lazy: () =>
      import('./pages/appointment-list-page').then((m) => ({
        Component: m.default,
      })),
  },
  {
    path: 'appointments/:id',
    lazy: () =>
      import('./pages/appointment-details-page').then((m) => ({
        Component: m.default,
      })),
  },
];
