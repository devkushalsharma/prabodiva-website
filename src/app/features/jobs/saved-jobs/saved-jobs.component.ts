import {
  Component,
  HostListener,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import {
  SavedJob,
  SavedJobService
} from '../../../core/services/saved-job.service';

@Component({
  selector: 'app-saved-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './saved-jobs.component.html',
  styleUrl: './saved-jobs.component.css'
})
export class SavedJobsComponent implements OnInit {

  savedJobs: SavedJob[] = [];

  loading = false;
  errorMessage = '';

  removingJobId: number | null = null;

  searchTerm = '';
  selectedWorkMode = '';
  selectedEmploymentType = '';

  selectedJob: SavedJob | null = null;

  constructor(
    private savedJobService: SavedJobService
  ) {}

  ngOnInit(): void {
    this.loadSavedJobs();
  }

  get filteredJobs(): SavedJob[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.savedJobs.filter(job => {
      const matchesSearch =
        !search ||
        (job.title || '').toLowerCase().includes(search) ||
        (job.companyName || '').toLowerCase().includes(search);

      const matchesWorkMode =
        !this.selectedWorkMode ||
        (job.workMode || '').toLowerCase() ===
        this.selectedWorkMode.toLowerCase();

      const matchesEmploymentType =
        !this.selectedEmploymentType ||
        (job.employmentType || '').toLowerCase() ===
        this.selectedEmploymentType.toLowerCase();

      return matchesSearch &&
        matchesWorkMode &&
        matchesEmploymentType;
    });
  }

  get workModes(): string[] {
    return [...new Set(
      this.savedJobs
        .map(job => job.workMode)
        .filter((value): value is string => !!value?.trim())
    )].sort();
  }

  get employmentTypes(): string[] {
    return [...new Set(
      this.savedJobs
        .map(job => job.employmentType)
        .filter((value): value is string => !!value?.trim())
    )].sort();
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.searchTerm.trim() ||
      this.selectedWorkMode ||
      this.selectedEmploymentType
    );
  }

  loadSavedJobs(): void {
    this.loading = true;
    this.errorMessage = '';

    this.savedJobService.getSavedJobs().subscribe({
      next: jobs => {
        this.savedJobs = jobs ?? [];
        this.loading = false;
      },
      error: error => {
        console.error('Error loading saved jobs:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to load your saved jobs. Please try again.';

        this.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Unable to load saved jobs',
          text: this.errorMessage,
          confirmButtonColor: '#3984C6'
        });
      }
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedWorkMode = '';
    this.selectedEmploymentType = '';
  }

  openDetails(job: SavedJob): void {
    this.selectedJob = job;
  }

  closeDetails(): void {
    this.selectedJob = null;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedJob) {
      this.closeDetails();
    }
  }

  removeSavedJob(job: SavedJob): void {
    if (this.removingJobId !== null) {
      return;
    }

    Swal.fire({
      title: 'Remove saved job?',
      html: `
        <p>Are you sure you want to remove
        <strong>${this.escapeHtml(job.title)}</strong>?</p>
        <p style="color:#718096;margin:0;">
          ${this.escapeHtml(job.companyName)}
        </p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, remove it',
      cancelButtonText: 'Keep job',
      confirmButtonColor: '#142B3D',
      cancelButtonColor: '#8795A1',
      reverseButtons: true,
      focusCancel: true
    }).then(result => {
      if (!result.isConfirmed) {
        return;
      }

      this.removingJobId = job.jobId;
      this.errorMessage = '';

      this.savedJobService.removeSavedJob(job.jobId).subscribe({
        next: () => {
          this.savedJobs = this.savedJobs.filter(
            item => item.jobId !== job.jobId
          );

          if (this.selectedJob?.jobId === job.jobId) {
            this.closeDetails();
          }

          this.removingJobId = null;

          Swal.fire({
            icon: 'success',
            title: 'Job removed',
            text: 'The job has been removed from your saved jobs.',
            confirmButtonColor: '#3984C6',
            timer: 2200,
            timerProgressBar: true,
            showConfirmButton: false
          });
        },
        error: error => {
          console.error('Error removing saved job:', error);

          this.errorMessage =
            error?.error?.message ||
            'Unable to remove this job. Please try again.';

          this.removingJobId = null;

          Swal.fire({
            icon: 'error',
            title: 'Removal failed',
            text: this.errorMessage,
            confirmButtonColor: '#3984C6'
          });
        }
      });
    });
  }

  private escapeHtml(value: string | null | undefined): string {
    return (value || '').replace(/[&<>"']/g, character => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };

      return entities[character];
    });
  }

  openApplication(job: SavedJob): void {
    if (!job.applicationUrl) {
      Swal.fire({
        icon: 'info',
        title: 'Application link unavailable',
        text: 'An application link has not been provided for this job.',
        confirmButtonColor: '#3984C6'
      });
      return;
    }

    window.open(
      job.applicationUrl,
      '_blank',
      'noopener,noreferrer'
    );
  }

  openCompanyWebsite(url?: string | null): void {
    if (!url) {
      return;
    }

    const safeUrl = /^https?:\/\//i.test(url)
      ? url
      : `https://${url}`;

    window.open(
      safeUrl,
      '_blank',
      'noopener,noreferrer'
    );
  }

  getSalary(job: SavedJob): string {
    if (
      job.minimumSalary == null &&
      job.maximumSalary == null
    ) {
      return 'Salary not disclosed';
    }

    const currency = job.salaryCurrency || 'INR';

    const formatAmount = (amount: number): string => {
      if (currency.toUpperCase() === 'INR') {
        return `₹${amount.toLocaleString('en-IN')}`;
      }

      return `${currency} ${amount.toLocaleString('en-US')}`;
    };

    if (
      job.minimumSalary != null &&
      job.maximumSalary != null
    ) {
      return `${formatAmount(job.minimumSalary)} - ${formatAmount(job.maximumSalary)}`;
    }

    if (job.minimumSalary != null) {
      return `From ${formatAmount(job.minimumSalary)}`;
    }

    return `Up to ${formatAmount(job.maximumSalary!)}`;
  }

  getExperience(job: SavedJob): string {
    const min = job.minimumExperienceMonths;
    const max = job.maximumExperienceMonths;

    if (min == null && max == null) {
      return 'Experience not specified';
    }

    const formatMonths = (months: number): string => {
      if (months < 12) {
        return `${months} month${months === 1 ? '' : 's'}`;
      }

      const years = months / 12;

      return `${Number.isInteger(years) ? years : years.toFixed(1)} year${years === 1 ? '' : 's'}`;
    };

    if (min != null && max != null) {
      return `${formatMonths(min)} - ${formatMonths(max)}`;
    }

    if (min != null) {
      return `${formatMonths(min)}+`;
    }

    return `Up to ${formatMonths(max!)}`;
  }

  getAllSkills(skills?: string | null): string[] {
    if (!skills) {
      return [];
    }

    return skills
      .split(/[,;\n]/)
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0);
  }

  getSkills(skills?: string | null): string[] {
    return this.getAllSkills(skills).slice(0, 8);
  }

  getDescription(description?: string | null): string {
    if (!description) {
      return 'No job description available.';
    }

    return description
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&#039;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  getPostedDate(date?: string | null): string {
    if (!date) {
      return 'Date not available';
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date not available';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  trackByJobId(index: number, job: SavedJob): number {
    return job.jobId;
  }
}