
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TailoredResume {
  id: number;
  masterResumeId: number;
  jobId: number | null;
  targetJobTitle: string;
  jobDescription: string;
  generatedResume: any;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ATSCategoryScore {
  category: string;
  score: number;
  explanation: string;
}

export interface ATSAnalysis {
  tailoredResumeId: number;
  overallScore: number;
  scoreExplanation: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  categoryScores: ATSCategoryScore[];
  improvementSuggestions: string[];
  strengths: string[];
  weaknesses: string[];
}

export interface ATSAnalysisHistory {
  id: number;
  tailoredResumeId: number;
  overallScore: number;
  analysis: ATSAnalysis;
  createdAt: string;
}

export interface AddAtsKeywordsRequest {
  keywords: string[];
  confirmedAccurate: boolean;
}

export interface AddAtsKeywordsResponse {
  message: string;
  resume: TailoredResume;
}

@Injectable({
  providedIn: 'root'
})
export class AtsService {

  private readonly apiUrl = `${environment.apiUrl}/resume-generation`;

  constructor(private http: HttpClient) {}

  getTailoredResumes(): Observable<TailoredResume[]> {
    return this.http.get<TailoredResume[]>(this.apiUrl);
  }

  analyzeResume(id: number): Observable<ATSAnalysis> {
    return this.http.post<ATSAnalysis>(
      `${this.apiUrl}/${id}/ats-analysis`,
      {}
    );
  }

  getAnalysisHistory(id: number): Observable<ATSAnalysisHistory[]> {
    return this.http.get<ATSAnalysisHistory[]>(
      `${this.apiUrl}/${id}/ats-analysis`
    );
  }

  addAtsKeywords(
    id: number,
    request: AddAtsKeywordsRequest
  ): Observable<AddAtsKeywordsResponse> {
    return this.http.post<AddAtsKeywordsResponse>(
      `${this.apiUrl}/${id}/ats-keywords`,
      request
    );
  }
}
