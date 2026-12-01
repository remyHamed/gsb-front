import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guard/auth.guard';
import { MainLayout } from './layouts/main-layout/main-layout';
import { managerGuard } from './core/auth/guard/manager.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'planning',
        loadComponent: () =>
          import('./features/planning/planning-board/planning-board').then((m) => m.PlanningBoard),
      },
      {
        path: 'employees',
        canActivate: [managerGuard],
        loadComponent: () =>
          import('./features/employees/employee-list/employee-list').then((m) => m.EmployeeList),
      },
      {
        path: '',
        redirectTo: 'planning',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'planning',
  },
];