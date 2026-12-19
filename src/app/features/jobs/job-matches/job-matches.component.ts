
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  JobMatchingService,
  JobMatchResponse
} from '../../../core/services/job-matching.service';

@Component({
  selector: 'app-job-matches',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './job-matches.component.html',
  styleUrl: './job-matches.component.css'
})
export class JobMatchesComponent implements OnInit {

  matches: JobMatchResponse[] = [];

  loading = false;
  errorMessage = '';

  minimumMatchScore = 0;
  pageNumber = 1;
  pageSize = 10;

  totalCount = 0;
  totalPages = 0;
  hasPreviousPage = false;
  hasNextPage = false;

  constructor(
    private jobMatchingService: JobMatchingService
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.loading = true;
    this.errorMessage = '';

    this.jobMatchingService.getMatches({
      minimumMatchScore: this.minimumMatchScore,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    }).subscribe({
      next: (response) => {
        this.matches = response.matches ?? [];

        this.totalCount = response.totalCount;
        this.totalPages = response.totalPages;
        this.pageNumber = response.pageNumber;
        this.pageSize = response.pageSize;

        this.hasPreviousPage = response.hasPreviousPage;
        this.hasNextPage = response.hasNextPage;

        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.matches = [];

        this.errorMessage =
          error.error?.message ||
          'Unable to load job matches. Please try again.';
      }
    });
  }

  applyFilters(): void {
    this.pageNumber = 1;
    this.loadMatches();
  }

  clearFilters(): void {
    this.minimumMatchScore = 0;
    this.pageSize = 10;
    this.pageNumber = 1;

    this.loadMatches();
  }

  previousPage(): void {
    if (this.hasPreviousPage && !this.loading) {
      this.pageNumber--;
      this.loadMatches();
    }
  }

  nextPage(): void {
    if (this.hasNextPage && !this.loading) {
      this.pageNumber++;
      this.loadMatches();
    }
  }

  getMatchClass(score: number): string {
    if (score >= 80) {
      return 'excellent';
    }

    if (score >= 60) {
      return 'good';
    }

    if (score >= 40) {
      return 'average';
    }

    return 'low';
  }

  trackByJobId(
    index: number,
    job: JobMatchResponse
  ): number {
    return job.jobId;
  }

  openApplicationUrl(url: string): void {
    if (!url) {
      return;
    }

    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
