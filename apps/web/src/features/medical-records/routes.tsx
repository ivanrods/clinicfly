import type { RouteObject } from 'react-router-dom';

export const medicalRecordRoutes: RouteObject[] = [
  {
    path: 'medical-records',
    lazy: () =>
      import('./pages/medical-record-list-page').then((m) => ({
        Component: m.default,
      })),
  },
  {
    path: 'medical-records/:id',
    lazy: () =>
      import('./pages/medical-record-details-page').then((m) => ({
        Component: m.default,
      })),
  },
];
