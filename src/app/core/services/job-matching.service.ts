
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface JobMatchRequest {
  minimumMatchScore?: number;
  pageNumber?: number;
  pageSize?: number;
}

export interface JobMatchResponse {
  jobId: number;
  jobTitle: string;
  companyName: string;
  location: string | null;
  applicationUrl: string;

  matchScore: number;

  skillMatchScore: number;
  experienceMatchScore: number;
  salaryMatchScore: number;
  locationMatchScore: number;

  matchedSkills: string[];
  missingSkills: string[];

  experienceMatches: boolean;
  salaryMatches: boolean;
  locationMatches: boolean;

  matchReasons: string[];
  improvementSuggestions: string[];
}

export interface JobMatchPagedResponse {
  matches: JobMatchResponse[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class JobMatchingService {

  private readonly apiUrl =
    `${environment.apiUrl}/jobmatching`;

  constructor(private http: HttpClient) {}

  getMatches(
    request: JobMatchRequest = {}
  ): Observable<JobMatchPagedResponse> {

    let params = new HttpParams();

    if (request.minimumMatchScore !== undefined) {
      params = params.set(
        'MinimumMatchScore',
        request.minimumMatchScore
      );
    }

    if (request.pageNumber !== undefined) {
      params = params.set(
        'PageNumber',
        request.pageNumber
      );
    }

    if (request.pageSize !== undefined) {
      params = params.set(
        'PageSize',
        request.pageSize
      );
    }

    return this.http.get<JobMatchPagedResponse>(
      this.apiUrl,
      { params }
    );
  }
}
