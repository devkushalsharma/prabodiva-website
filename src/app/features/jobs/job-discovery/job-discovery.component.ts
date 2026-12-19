
import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  JobDiscoveryService,
  JobListing,
  JobSearchRequest
} from '../../../core/services/job-discovery.service';

import {
  JobApplicationService,
  JobApplication,
  CreateJobApplicationRequest
} from '../../../core/services/job-application.service';

import {
  SavedJobService,
  SavedJob
} from '../../../core/services/saved-job.service';

@Component({
  selector: 'app-job-discovery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './job-discovery.component.html',
  styleUrl: './job-discovery.component.css'
})
export class JobDiscoveryComponent implements OnInit {

  jobs: JobListing[] = [];

  loading = false;
  loadingMore = false;
  errorMessage = '';
  trackingErrorMessage = '';
  savingErrorMessage = '';
  hasMore = false;

  pageNumber = 1;
  pageSize = 12;

  trackedJobIds = new Set<number>();
  trackingJobIds = new Set<number>();

  savedJobIds = new Set<number>();
  savingJobIds = new Set<number>();

  selectedJob: JobListing | null = null;

  filters = {
    keyword: '',
    location: '',
    employmentType: '',
    workMode: '',
    minimumSalary: null as number | null,
    maximumSalary: null as number | null,
    minimumExperienceMonths: null as number | null,
    maximumExperienceMonths: null as number | null,
    isRemotePreferred: false
  };

  showFilters = true;

  constructor(
    private jobDiscoveryService: JobDiscoveryService,
    private jobApplicationService: JobApplicationService,
    private savedJobService: SavedJobService
  ) {}

  ngOnInit(): void {
    this.loadTrackedJobs();
    this.loadSavedJobs();
    this.loadJobs();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeJobDetails();
  }

  loadTrackedJobs(): void {
    this.jobApplicationService.getAll().subscribe({
      next: (applications: JobApplication[]) => {
        this.trackedJobIds = new Set(
          applications
            .filter(application => application.jobId != null)
            .map(application => application.jobId as number)
        );
      },
      error: () => {
        // Job discovery remains available if tracking data fails.
      }
    });
  }

  loadSavedJobs(): void {
    this.savedJobService.getSavedJobs().subscribe({
      next: (savedJobs: SavedJob[]) => {
        this.savedJobIds = new Set(
          savedJobs.map(savedJob => savedJob.jobId)
        );
      },
      error: () => {
        // Job discovery remains available if saved jobs fail to load.
      }
    });
  }

  isTracked(jobId: number): boolean {
    return this.trackedJobIds.has(jobId);
  }

  isTracking(jobId: number): boolean {
    return this.trackingJobIds.has(jobId);
  }

  isSaved(jobId: number): boolean {
    return this.savedJobIds.has(jobId);
  }

  isSaving(jobId: number): boolean {
    return this.savingJobIds.has(jobId);
  }

  saveJob(job: JobListing): void {
    if (this.isSaved(job.id) || this.isSaving(job.id)) {
      return;
    }

    this.savingErrorMessage = '';
    this.savingJobIds.add(job.id);

    this.savedJobService.saveJob(job.id).subscribe({
      next: (savedJob: SavedJob) => {
        this.savedJobIds.add(savedJob.jobId ?? job.id);
        this.savingJobIds.delete(job.id);
      },
      error: (error) => {
        this.savingJobIds.delete(job.id);

        if (error.status === 409) {
          this.savedJobIds.add(job.id);
          return;
        }

        this.savingErrorMessage =
          error.error?.message ||
          'Unable to save this job. Please try again.';
      }
    });
  }

  trackJob(job: JobListing): void {
    if (this.isTracked(job.id) || this.isTracking(job.id)) {
      return;
    }

    this.trackingErrorMessage = '';
    this.trackingJobIds.add(job.id);

    const request: CreateJobApplicationRequest = {
      jobId: job.id,
      companyName: job.companyName,
      jobTitle: job.title,
      location: job.location || '',
      jobType: job.employmentType || 'Full Time',
      status: 'Saved',
      appliedDate: null
    };

    this.jobApplicationService.create(request).subscribe({
      next: (application: JobApplication) => {
        this.trackedJobIds.add(application.jobId ?? job.id);
        this.trackingJobIds.delete(job.id);
      },
      error: (error) => {
        this.trackingJobIds.delete(job.id);

        if (error.status === 409) {
          this.trackedJobIds.add(job.id);
          return;
        }

        this.trackingErrorMessage =
          error.error?.message ||
          'Unable to track this job. Please try again.';
      }
    });
  }

  loadJobs(loadMore = false): void {
    if (this.loading || this.loadingMore) {
      return;
    }

    if (loadMore) {
      this.loadingMore = true;
    } else {
      this.loading = true;
      this.pageNumber = 1;
      this.errorMessage = '';
    }

    const request: JobSearchRequest = {
      keyword: this.filters.keyword.trim() || undefined,
      location: this.filters.location.trim() || undefined,
      employmentType: this.filters.employmentType || undefined,
      workMode: this.filters.workMode || undefined,
      minimumSalary: this.filters.minimumSalary ?? undefined,
      maximumSalary: this.filters.maximumSalary ?? undefined,
      minimumExperienceMonths:
        this.filters.minimumExperienceMonths ?? undefined,
      maximumExperienceMonths:
        this.filters.maximumExperienceMonths ?? undefined,
      isRemotePreferred: this.filters.isRemotePreferred
        ? true
        : undefined,
      isActive: true,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };

    this.jobDiscoveryService.searchJobs(request).subscribe({
      next: (response) => {
        const results = response ?? [];

        if (loadMore) {
          this.jobs = [...this.jobs, ...results];
        } else {
          this.jobs = results;
        }

        this.hasMore = results.length === this.pageSize;
        this.loading = false;
        this.loadingMore = false;
      },
      error: (error) => {
        this.loading = false;
        this.loadingMore = false;

        if (!loadMore) {
          this.jobs = [];
        }

        this.errorMessage =
          error.error?.message ||
          'Unable to load jobs. Please try again.';
      }
    });
  }

  searchJobs(): void {
    this.closeJobDetails();
    this.pageNumber = 1;
    this.loadJobs();
  }

  clearFilters(): void {
    this.filters = {
      keyword: '',
      location: '',
      employmentType: '',
      workMode: '',
      minimumSalary: null,
      maximumSalary: null,
      minimumExperienceMonths: null,
      maximumExperienceMonths: null,
      isRemotePreferred: false
    };

    this.pageNumber = 1;
    this.closeJobDetails();
    this.loadJobs();
  }

  loadMore(): void {
    if (!this.hasMore || this.loadingMore || this.loading) {
      return;
    }

    this.pageNumber++;
    this.loadJobs(true);
  }

  openJobDetails(job: JobListing): void {
    this.selectedJob = job;
  }

  closeJobDetails(): void {
    this.selectedJob = null;
  }

  applyForJob(job: JobListing): void {
    if (!job.applicationUrl) {
      return;
    }

    window.open(
      job.applicationUrl,
      '_blank',
      'noopener,noreferrer'
    );
  }

  getSkills(job: JobListing): string[] {
    if (!job.requiredSkills) {
      return [];
    }

    return job.requiredSkills
      .split(/[,;|]/)
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0)
      .slice(0, 8);
  }

  getDescription(description: string): string {
    if (!description) {
      return 'No job description available.';
    }

    return description
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }

  formatSalary(job: JobListing): string {
    if (
      job.minimumSalary == null &&
      job.maximumSalary == null
    ) {
      return 'Not disclosed';
    }

    const currency = job.salaryCurrency || 'INR';

    try {
      const formatter = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0
      });

      if (
        job.minimumSalary != null &&
        job.maximumSalary != null
      ) {
        return `${formatter.format(job.minimumSalary)} - ${formatter.format(job.maximumSalary)}`;
      }

      if (job.minimumSalary != null) {
        return `From ${formatter.format(job.minimumSalary)}`;
      }

      return `Up to ${formatter.format(job.maximumSalary!)}`;
    } catch {
      return `${job.minimumSalary ?? ''} - ${job.maximumSalary ?? ''} ${currency}`;
    }
  }

  formatExperience(job: JobListing): string {
    const minimum = job.minimumExperienceMonths;
    const maximum = job.maximumExperienceMonths;

    if (minimum == null && maximum == null) {
      return 'Not specified';
    }

    const formatMonths = (months: number): string => {
      if (months < 12) {
        return `${months} month${months === 1 ? '' : 's'}`;
      }

      const years = months / 12;

      return `${Number.isInteger(years) ? years : years.toFixed(1)} year${years === 1 ? '' : 's'}`;
    };

    if (minimum != null && maximum != null) {
      return `${formatMonths(minimum)} - ${formatMonths(maximum)}`;
    }

    if (minimum != null) {
      return `${formatMonths(minimum)}+`;
    }

    return `Up to ${formatMonths(maximum!)}`;
  }

  formatPostedDate(date?: string | null): string {
    if (!date) {
      return 'Recently posted';
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return 'Recently posted';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  trackByJobId(index: number, job: JobListing): number {
    return job.id;
  }
}
