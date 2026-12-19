
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';
import { filter, Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';

interface PageInfo {
  title: string;
  description: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit, OnDestroy {

  sidebarOpen = false;
  sidebarCollapsed = false;

  currentYear = new Date().getFullYear();

  pageTitle = 'Overview';
  pageDescription = 'Your career intelligence dashboard.';

  private routerSubscription?: Subscription;

  private readonly pageInfo: Record<string, PageInfo> = {

    '/dashboard': {
      title: 'Overview',
      description: 'Your career intelligence dashboard.'
    },

    '/resumes': {
      title: 'Resume Studio',
      description: 'Manage, review and improve your professional resumes.'
    },

    '/discover-jobs': {
      title: 'Discover Jobs',
      description: 'Explore job opportunities that match your career goals.'
    },

    '/saved-jobs': {
      title: 'Saved Jobs',
      description: 'Revisit the opportunities you have bookmarked.'
    },

    '/jobs': {
      title: 'My Applications',
      description: 'Track and manage your job application journey.'
    },

    '/job-matches': {
      title: 'AI Job Matches',
      description: 'Discover opportunities aligned with your skills and career goals.'
    },

    '/ats-analysis': {
      title: 'AI Resume Analysis',
      description: 'Understand your resume performance and identify improvements.'
    }
  };

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {

    this.updatePageInfo(this.router.url);

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(event => {

        const navigation = event as NavigationEnd;

        this.updatePageInfo(navigation.urlAfterRedirects);

        if (this.isMobile) {
          this.sidebarOpen = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  get isMobile(): boolean {
    return window.innerWidth <= 768;
  }

  get toggleArrowIcon(): string {

    if (this.isMobile) {
      return this.sidebarOpen
        ? 'bi bi-chevron-left'
        : 'bi bi-chevron-right';
    }

    return this.sidebarCollapsed
      ? 'bi bi-chevron-right'
      : 'bi bi-chevron-left';
  }

  private updatePageInfo(url: string): void {

    const path = url.split('?')[0].split('#')[0];

    const info = this.pageInfo[path] || {
      title: 'PRABODIVA',
      description: "Awaken What's Possible."
    };

    this.pageTitle = info.title;
    this.pageDescription = info.description;
  }

  toggleSidebar(): void {

    if (this.isMobile) {
      this.sidebarOpen = !this.sidebarOpen;
      return;
    }

    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  closeSidebar(): void {

    if (this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('window:resize')
  onWindowResize(): void {

    if (!this.isMobile) {
      this.sidebarOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {

    if (this.isMobile && this.sidebarOpen) {
      this.sidebarOpen = false;
    }
  }
}
