
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TailoredResume {
  id: number;
  masterResumeId: number;
  jobId: number;
  targetJobTitle: string;
  jobDescription: string;
  generatedResume: any;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TailoredResumeVersion {
  id: number;
  tailoredResumeId: number;
  versionNumber: number;
  targetJobTitle: string;
  jobDescription: string;
  isApproved: boolean;
  changeDescription: string;
  createdAt: string;
  generatedContentJson: string;
}

@Injectable({
  providedIn: 'root'
})
export class ResumeGenerationService {

  private readonly apiUrl =
    `${environment.apiUrl}/resume-generation`;

  constructor(private http: HttpClient) {}

  getAllResumes(): Observable<TailoredResume[]> {
    return this.http.get<TailoredResume[]>(this.apiUrl);
  }

  getResumeById(id: number): Observable<TailoredResume> {
    return this.http.get<TailoredResume>(
      `${this.apiUrl}/${id}`
    );
  }

  getVersions(
    resumeId: number
  ): Observable<TailoredResumeVersion[]> {
    return this.http.get<TailoredResumeVersion[]>(
      `${this.apiUrl}/${resumeId}/versions`
    );
  }

  restoreVersion(
    resumeId: number,
    versionId: number
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/${resumeId}/versions/${versionId}/restore`,
      {}
    );
  }
}
