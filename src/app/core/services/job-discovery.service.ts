
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface JobSearchRequest {
  keyword?: string;
  title?: string;
  companyName?: string;
  location?: string;
  employmentType?: string;
  workMode?: string;
  minimumSalary?: number;
  maximumSalary?: number;
  minimumExperienceMonths?: number;
  maximumExperienceMonths?: number;
  isRemotePreferred?: boolean;
  isActive?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface JobListing {
  id: number;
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
  sourceJobId?: string | null;
  applicationUrl: string;
  postedAt?: string | null;
  applicationDeadline?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobDiscoveryService {

  private readonly apiUrl = `${environment.apiUrl}/jobs`;

  constructor(private http: HttpClient) {}

  searchJobs(request: JobSearchRequest = {}): Observable<JobListing[]> {
    let params = new HttpParams();

    Object.entries(request).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(
          key.charAt(0).toUpperCase() + key.slice(1),
          String(value)
        );
      }
    });

    return this.http.get<JobListing[]>(this.apiUrl, { params });
  }

  getJobById(id: number): Observable<JobListing> {
    return this.http.get<JobListing>(`${this.apiUrl}/${id}`);
  }
}
