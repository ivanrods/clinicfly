import type { RouteObject } from 'react-router-dom';

export const userRoutes: RouteObject[] = [
  {
    path: 'users',
    lazy: () =>
      import('./pages/user-list-page').then((m) => ({
        Component: m.default,
      })),
  },
  {
    path: 'users/:id',
    lazy: () =>
      import('./pages/user-details-page').then((m) => ({
        Component: m.default,
      })),
  },
];
