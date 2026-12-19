
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  ResumeGenerationService,
  TailoredResume,
  TailoredResumeVersion
} from '../../../core/services/resume-generation.service';

@Component({
  selector: 'app-resume-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resume-list.component.html',
  styleUrl: './resume-list.component.css'
})
export class ResumeListComponent implements OnInit {

  resumes: TailoredResume[] = [];
  versions: TailoredResumeVersion[] = [];

  selectedResume: TailoredResume | null = null;
  selectedVersion: TailoredResumeVersion | null = null;

  previewData: any = null;

  loading = false;
  loadingVersions = false;
  restoring = false;

  errorMessage = '';
  successMessage = '';

  constructor(
    private resumeService: ResumeGenerationService
  ) {}

  ngOnInit(): void {
    this.loadResumes();
  }

  // Resume statistics

  get totalResumeCount(): number {
    return this.resumes.length;
  }

  get approvedResumeCount(): number {
    return this.resumes.filter(
      resume => resume.isApproved
    ).length;
  }

  get draftResumeCount(): number {
    return this.resumes.filter(
      resume => !resume.isApproved
    ).length;
  }

  // Load resumes

  loadResumes(): void {
    this.loading = true;
    this.errorMessage = '';

    this.resumeService.getAllResumes().subscribe({
      next: (resumes) => {
        this.resumes = resumes ?? [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading resumes:', error);

        this.errorMessage =
          error.error?.message ||
          'Failed to load resumes. Please try again.';

        this.loading = false;
      }
    });
  }

  // Load version history

  loadVersions(resume: TailoredResume): void {
    this.selectedResume = resume;
    this.selectedVersion = null;
    this.previewData = null;
    this.versions = [];

    this.loadingVersions = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.resumeService.getVersions(resume.id).subscribe({
      next: (versions) => {
        this.versions = versions ?? [];
        this.loadingVersions = false;
      },
      error: (error) => {
        console.error('Error loading resume versions:', error);

        this.errorMessage =
          error.error?.message ||
          'Failed to load version history.';

        this.loadingVersions = false;
      }
    });
  }

  // Preview a version

  previewVersion(version: TailoredResumeVersion): void {
    this.selectedVersion = version;
    this.previewData = null;
    this.errorMessage = '';

    try {
      if (!version.generatedContentJson) {
        throw new Error('Resume content is empty.');
      }

      const parsedData = JSON.parse(
        version.generatedContentJson
      );

      if (
        parsedData === null ||
        typeof parsedData !== 'object' ||
        Array.isArray(parsedData)
      ) {
        throw new Error('Invalid resume content format.');
      }

      this.previewData = parsedData;
    } catch (error) {
      console.error('Error parsing resume version:', error);

      this.selectedVersion = null;
      this.previewData = null;

      this.errorMessage =
        'Unable to preview this resume version. The saved content is invalid or empty.';
    }
  }

  // Restore a previous version

  restoreVersion(version: TailoredResumeVersion): void {
    if (!this.selectedResume || this.restoring) {
      return;
    }

    if (this.selectedResume.isApproved) {
      this.errorMessage =
        'Approved resumes cannot be modified or restored.';
      return;
    }

    const confirmed = confirm(
      `Restore Version ${version.versionNumber}?\n\n` +
      'Your current resume will be replaced.'
    );

    if (!confirmed) {
      return;
    }

    this.restoring = true;
    this.errorMessage = '';
    this.successMessage = '';

    const resumeId = this.selectedResume.id;

    this.resumeService.restoreVersion(
      resumeId,
      version.id
    ).subscribe({
      next: (response) => {
        this.restoring = false;

        this.successMessage =
          response?.message ||
          'Resume version restored successfully.';

        this.refreshResumeList();
        this.refreshSelectedResume(resumeId);
      },
      error: (error) => {
        console.error('Error restoring resume version:', error);

        this.errorMessage =
          error.error?.message ||
          'Failed to restore resume version. Please try again.';

        this.restoring = false;
      }
    });
  }

  // Refresh resume cards without clearing success messages

  private refreshResumeList(): void {
    this.resumeService.getAllResumes().subscribe({
      next: (resumes) => {
        this.resumes = resumes ?? [];
      },
      error: (error) => {
        console.error('Error refreshing resume list:', error);
      }
    });
  }

  // Refresh selected resume and its versions

  private refreshSelectedResume(resumeId: number): void {
    this.resumeService.getResumeById(resumeId).subscribe({
      next: (resume) => {
        this.selectedResume = resume;

        this.resumeService.getVersions(resumeId).subscribe({
          next: (versions) => {
            this.versions = versions ?? [];
          },
          error: (error) => {
            console.error('Error refreshing version history:', error);
          }
        });
      },
      error: (error) => {
        console.error('Error refreshing selected resume:', error);

        this.errorMessage =
          'Resume restored, but refreshing its details failed.';
      }
    });
  }

  // Close preview

  closePreview(): void {
    this.selectedVersion = null;
    this.previewData = null;
  }

  // Close version history

  closeHistory(): void {
    this.selectedResume = null;
    this.selectedVersion = null;
    this.previewData = null;
    this.versions = [];
    this.loadingVersions = false;
  }

}
