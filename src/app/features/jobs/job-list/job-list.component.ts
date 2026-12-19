
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  JobApplication,
  JobApplicationService,
  CreateJobApplicationRequest
} from '../../../core/services/job-application.service';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.css'
})
export class JobListComponent implements OnInit {

  jobs: JobApplication[] = [];

  showForm = false;
  loading = false;
  saving = false;

  deletingId: number | null = null;
  editingId: number | null = null;
  updatingStatusId: number | null = null;

  errorMessage = '';
  successMessage = '';

  formJob: CreateJobApplicationRequest = this.getEmptyForm();

  constructor(private jobService: JobApplicationService) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  private getEmptyForm(): CreateJobApplicationRequest {
    return {
      companyName: '',
      jobTitle: '',
      location: '',
      jobType: 'Full Time',
      status: 'Saved',
      appliedDate: null
    };
  }

  // Statistics
  get totalCount(): number {
    return this.jobs.length;
  }

  get savedCount(): number {
    return this.jobs.filter(j => j.status === 'Saved').length;
  }

  get appliedCount(): number {
    return this.jobs.filter(j => j.status === 'Applied').length;
  }

  get interviewCount(): number {
    return this.jobs.filter(j => j.status === 'Interview').length;
  }

  get rejectedCount(): number {
    return this.jobs.filter(j => j.status === 'Rejected').length;
  }

  get offerCount(): number {
    return this.jobs.filter(j => j.status === 'Offer').length;
  }

  // Load applications
  loadJobs(): void {
    this.loading = true;
    this.errorMessage = '';

    this.jobService.getAll().subscribe({
      next: jobs => {
        this.jobs = jobs;
        this.loading = false;
      },
      error: error => {
        console.error('Error loading applications:', error);
        this.errorMessage =
          error.error?.message || 'Failed to load job applications.';
        this.loading = false;
      }
    });
  }

  // Open add form
  openForm(): void {
    this.editingId = null;
    this.formJob = this.getEmptyForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  // Close form
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.saving = false;
    this.formJob = this.getEmptyForm();
  }

  // Validate form
  private validateForm(): boolean {
    if (
      !this.formJob.companyName.trim() ||
      !this.formJob.jobTitle.trim() ||
      !this.formJob.location.trim()
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return false;
    }

    return true;
  }

  // Format UTC timestamp as IST
  formatIstDateTime(value?: string | null): string {
    if (!value) {
      return '-';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '-';
    }

    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  }

  // Create application
  addJob(): void {
    if (!this.validateForm()) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request: CreateJobApplicationRequest = {
      jobId: this.formJob.jobId ?? null,
      companyName: this.formJob.companyName.trim(),
      jobTitle: this.formJob.jobTitle.trim(),
      location: this.formJob.location.trim(),
      jobType: this.formJob.jobType,
      status: this.formJob.status,
      appliedDate: null
    };

    this.jobService.create(request).subscribe({
      next: () => {
        this.closeForm();
        this.successMessage = 'Job application saved successfully.';
        this.loadJobs();
      },
      error: error => {
        console.error('Error saving application:', error);
        this.errorMessage =
          error.error?.message || 'Failed to save job application.';
        this.saving = false;
      }
    });
  }

  // Edit application
  startEdit(job: JobApplication): void {
    this.editingId = job.id;

    this.formJob = {
      jobId: job.jobId,
      companyName: job.companyName,
      jobTitle: job.jobTitle,
      location: job.location,
      jobType: job.jobType,
      status: job.status,
      appliedDate: null
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  // Update application
  updateJob(): void {
    if (this.editingId === null || !this.validateForm()) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const id = this.editingId;

    const request: CreateJobApplicationRequest = {
      jobId: this.formJob.jobId ?? null,
      companyName: this.formJob.companyName.trim(),
      jobTitle: this.formJob.jobTitle.trim(),
      location: this.formJob.location.trim(),
      jobType: this.formJob.jobType,
      status: this.formJob.status,
      appliedDate: null
    };

    this.jobService.update(id, request).subscribe({
      next: () => {
        this.closeForm();
        this.successMessage = 'Job application updated successfully.';
        this.loadJobs();
      },
      error: error => {
        console.error('Error updating application:', error);
        this.errorMessage =
          error.error?.message || 'Failed to update job application.';
        this.saving = false;
      }
    });
  }

  // Quick status update from table
  updateStatus(job: JobApplication, newStatus: string): void {
    if (job.status === newStatus || this.updatingStatusId !== null) {
      return;
    }

    this.updatingStatusId = job.id;
    this.errorMessage = '';
    this.successMessage = '';

    const request: CreateJobApplicationRequest = {
      jobId: job.jobId,
      companyName: job.companyName,
      jobTitle: job.jobTitle,
      location: job.location,
      jobType: job.jobType,
      status: newStatus,
      appliedDate: job.appliedDate ?? null
    };

    this.jobService.update(job.id, request).subscribe({
      next: () => {
        this.updatingStatusId = null;
        this.successMessage =
          `Application status changed to ${newStatus}.`;
        this.loadJobs();
      },
      error: error => {
        console.error('Error updating status:', error);
        this.errorMessage =
          error.error?.message || 'Failed to update application status.';
        this.updatingStatusId = null;
        this.loadJobs();
      }
    });
  }

  // Delete application
  deleteJob(id: number): void {
    if (!confirm('Are you sure you want to delete this application?')) {
      return;
    }

    this.deletingId = id;
    this.errorMessage = '';
    this.successMessage = '';

    this.jobService.delete(id).subscribe({
      next: () => {
        this.jobs = this.jobs.filter(job => job.id !== id);
        this.successMessage = 'Job application deleted successfully.';
        this.deletingId = null;
      },
      error: error => {
        console.error('Error deleting application:', error);
        this.errorMessage =
          error.error?.message || 'Failed to delete job application.';
        this.deletingId = null;
      }
    });
  }

  // Status badge classes
  getStatusClass(status: string): string {
    switch (status) {
      case 'Saved':
        return 'bg-secondary';
      case 'Applied':
        return 'bg-primary';
      case 'Interview':
        return 'bg-info text-dark';
      case 'Rejected':
        return 'bg-danger';
      case 'Offer':
        return 'bg-success';
      default:
        return 'bg-secondary';
    }
  }
}
