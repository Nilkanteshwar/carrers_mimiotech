import { Routes } from '@angular/router';


export const routes: Routes = [

  {
    path: '',
    loadComponent: () => import('./candidate-form/candidate-form').then(m => m.CandidateFormComponent)
  },
  {
  path: 'dashboard',
  loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
}

];
