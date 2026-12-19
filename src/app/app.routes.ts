import { Routes } from '@angular/router';

import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';

import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';

import { DashboardComponent } from './features/dashboard/dashboard/dashboard.component';
import { ResumeListComponent } from './features/resumes/resume-list/resume-list.component';

import { JobListComponent } from './features/jobs/job-list/job-list.component';
import { JobMatchesComponent } from './features/jobs/job-matches/job-matches.component';
import { JobDiscoveryComponent } from './features/jobs/job-discovery/job-discovery.component';
import { SavedJobsComponent } from './features/jobs/saved-jobs/saved-jobs.component';

import { AtsAnalysisComponent } from './features/ats/ats-analysis/ats-analysis.component';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard]
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      {
        path: 'resumes',
        component: ResumeListComponent
      },
      {
        path: 'discover-jobs',
        component: JobDiscoveryComponent
      },
      {
        path: 'job-matches',
        component: JobMatchesComponent
      },
      {
        path: 'jobs',
        component: JobListComponent
      },
      {
        path: 'saved-jobs',
        component: SavedJobsComponent
      },
      {
        path: 'ats-analysis',
        component: AtsAnalysisComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];