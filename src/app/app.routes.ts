import { Routes } from '@angular/router';
// import { AuthGuard } from './auth.guard';

export const routes: Routes = [

  // Public candidate form (default screen)
  {
    path: '',
    loadComponent: () =>
      import('./candidate-form/candidate-form.component').then(
        m => m.CandidateFormComponent
      )
  },

  // Login page (public)
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then(m => m.LoginComponent)
  },

  // Dashboard (protected)
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
    // canActivate: [AuthGuard]
  },

  // Clients (protected)
  {
    path: 'clients',
    loadComponent: () =>
      import('./clients/clients').then(m => m.Clients),
    // canActivate: [AuthGuard]
  },

  // Fallback → show candidate form
  {
    path: '**',
    redirectTo: ''
  }
];
