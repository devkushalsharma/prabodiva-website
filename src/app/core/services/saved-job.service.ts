
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SavedJob {
  id: number;
  jobId: number;
  savedAt: string;

  title: string;
  companyName: string;
  companyWebsite?: string | null;
  companyLogoUrl?: string | null;
  location?: string | null;

  employmentType: string;
  workMode: string;

  minimumSalary?: number | null;
  maximumSalary?: number | null;
  salaryCurrency?: string | null;

  description: string;
  requiredSkills?: string | null;

  minimumExperienceMonths?: number | null;
  maximumExperienceMonths?: number | null;

  source: string;
  applicationUrl: string;

  postedAt?: string | null;
  applicationDeadline?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class SavedJobService {
  private readonly apiUrl = `${environment.apiUrl}/savedjobs`;

  constructor(private http: HttpClient) {}

  getSavedJobs(): Observable<SavedJob[]> {
    return this.http.get<SavedJob[]>(this.apiUrl);
  }

  saveJob(jobId: number): Observable<SavedJob> {
    return this.http.post<SavedJob>(`${this.apiUrl}/${jobId}`, {});
  }

  removeSavedJob(jobId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${jobId}`);
  }
}
