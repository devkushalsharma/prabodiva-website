
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AtsService,
  TailoredResume,
  ATSAnalysis,
  ATSAnalysisHistory
} from '../../../core/services/ats.service';

@Component({
  selector: 'app-ats-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ats-analysis.component.html',
  styleUrl: './ats-analysis.component.css'
})
export class AtsAnalysisComponent implements OnInit {

  resumes: TailoredResume[] = [];
  selectedResumeId: number | null = null;

  analysis: ATSAnalysis | null = null;
  analysisHistory: ATSAnalysisHistory[] = [];

  selectedMissingKeywords: string[] = [];
  confirmedAccurate = false;

  loadingResumes = false;
  analyzing = false;
  loadingHistory = false;
  savingKeywords = false;

  errorMessage = '';
  successMessage = '';

  constructor(private atsService: AtsService) {}

  ngOnInit(): void {
    this.loadResumes();
  }

  get selectedResumeIsApproved(): boolean {
    return this.resumes.find(
      resume => resume.id === this.selectedResumeId
    )?.isApproved ?? false;
  }

  get selectedResume(): TailoredResume | undefined {
    return this.resumes.find(
      resume => resume.id === this.selectedResumeId
    );
  }

  get overallScoreLabel(): string {
    if (!this.analysis) {
      return '';
    }

    if (this.analysis.overallScore >= 80) {
      return 'Strong Match';
    }

    if (this.analysis.overallScore >= 60) {
      return 'Moderate Match';
    }

    return 'Needs Improvement';
  }

  loadResumes(): void {
    this.loadingResumes = true;
    this.errorMessage = '';

    this.atsService.getTailoredResumes().subscribe({
      next: (resumes) => {
        this.resumes = resumes ?? [];
        this.loadingResumes = false;

        if (this.resumes.length > 0) {
          this.selectedResumeId = this.resumes[0].id;
          this.loadAnalysisHistory(this.resumes[0].id);
        }
      },
      error: (error) => {
        this.loadingResumes = false;
        this.errorMessage =
          error.error?.message ||
          'Unable to load tailored resumes. Please try again.';
      }
    });
  }

  onResumeChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    this.selectedResumeId = value ? Number(value) : null;

    this.analysis = null;
    this.analysisHistory = [];
    this.selectedMissingKeywords = [];
    this.confirmedAccurate = false;
    this.successMessage = '';
    this.errorMessage = '';

    if (this.selectedResumeId !== null) {
      this.loadAnalysisHistory(this.selectedResumeId);
    }
  }

  analyzeResume(): void {
    if (!this.selectedResumeId || this.analyzing) {
      return;
    }

    this.analyzing = true;
    this.analysis = null;
    this.selectedMissingKeywords = [];
    this.confirmedAccurate = false;
    this.errorMessage = '';
    this.successMessage = '';

    const resumeId = this.selectedResumeId;

    this.atsService.analyzeResume(resumeId).subscribe({
      next: (result) => {
        this.analysis = result;
        this.analyzing = false;

        this.successMessage =
          'ATS analysis completed successfully!';

        this.loadAnalysisHistory(resumeId);
      },
      error: (error) => {
        this.analyzing = false;
        this.errorMessage =
          error.error?.message ||
          'ATS analysis failed. Please try again.';
      }
    });
  }

  toggleKeyword(keyword: string, checked: boolean): void {
    if (checked) {
      if (!this.selectedMissingKeywords.includes(keyword)) {
        this.selectedMissingKeywords = [
          ...this.selectedMissingKeywords,
          keyword
        ];
      }
    } else {
      this.selectedMissingKeywords =
        this.selectedMissingKeywords.filter(
          item => item !== keyword
        );
    }
  }

  isKeywordSelected(keyword: string): boolean {
    return this.selectedMissingKeywords.includes(keyword);
  }

  saveSelectedKeywords(): void {
    if (
      !this.selectedResumeId ||
      this.selectedMissingKeywords.length === 0 ||
      !this.confirmedAccurate ||
      this.savingKeywords ||
      this.selectedResumeIsApproved
    ) {
      return;
    }

    this.savingKeywords = true;
    this.errorMessage = '';
    this.successMessage = '';

    const resumeId = this.selectedResumeId;

    this.atsService.addAtsKeywords(
      resumeId,
      {
        keywords: this.selectedMissingKeywords,
        confirmedAccurate: this.confirmedAccurate
      }
    ).subscribe({
      next: (response) => {
        this.savingKeywords = false;

        this.selectedMissingKeywords = [];
        this.confirmedAccurate = false;

        this.successMessage =
          response.message ||
          'Selected keywords saved successfully.';

        // Re-run ATS analysis using the updated resume.
        this.analyzeResume();
      },
      error: (error) => {
        this.savingKeywords = false;

        this.errorMessage =
          error.error?.message ||
          'Unable to save selected keywords. Please try again.';
      }
    });
  }

  loadAnalysisHistory(resumeId: number): void {
    this.loadingHistory = true;

    this.atsService.getAnalysisHistory(resumeId).subscribe({
      next: (history) => {
        this.analysisHistory = history ?? [];
        this.loadingHistory = false;
      },
      error: () => {
        this.analysisHistory = [];
        this.loadingHistory = false;
      }
    });
  }
}
