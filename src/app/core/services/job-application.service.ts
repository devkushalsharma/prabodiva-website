
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface JobApplication {
  id: number;
  jobId?: number | null;
  companyName: string;
  jobTitle: string;
  location: string;
  jobType: string;
  status: string;
  appliedDate?: string | null;
  statusUpdatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobApplicationRequest {
  jobId?: number | null;
  companyName: string;
  jobTitle: string;
  location: string;
  jobType: string;
  status: string;
  appliedDate?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class JobApplicationService {
  private readonly apiUrl = `${environment.apiUrl}/jobapplications`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(this.apiUrl);
  }

  getById(id: number): Observable<JobApplication> {
    return this.http.get<JobApplication>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateJobApplicationRequest): Observable<JobApplication> {
    return this.http.post<JobApplication>(this.apiUrl, request);
  }

  update(id: number, request: CreateJobApplicationRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, request);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
