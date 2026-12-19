import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthUser {
  email: string;
  fullName: string;
  expiration: string;
}

export interface AuthResponse {
  token: string;
  expiration: string;
  email: string;
  fullName: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly tokenKey = 'jobpilot_token';
  private readonly userKey = 'jobpilot_user';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      request
    );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      request
    ).pipe(
      tap(response => this.saveAuthData(response))
    );
  }

  private saveAuthData(response: AuthResponse): void {
    if (
      !response?.token ||
      !response.expiration ||
      !Number.isFinite(new Date(response.expiration).getTime())
    ) {
      throw new Error('The server returned an invalid authentication response.');
    }

    const user: AuthUser = {
      email: response.email ?? '',
      fullName: response.fullName ?? '',
      expiration: response.expiration
    };

    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): AuthUser | null {
    const storedUser = localStorage.getItem(this.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      const user = JSON.parse(storedUser) as AuthUser;

      if (
        !user ||
        typeof user.email !== 'string' ||
        typeof user.fullName !== 'string' ||
        typeof user.expiration !== 'string'
      ) {
        this.clearAuthData();
        return null;
      }

      return user;
    } catch {
      this.clearAuthData();
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const user = this.getUser();

    if (!token || !user?.expiration) {
      this.clearAuthData();
      return false;
    }

    const expirationTime = new Date(user.expiration).getTime();

    if (
      !Number.isFinite(expirationTime) ||
      expirationTime <= Date.now()
    ) {
      this.clearAuthData();
      return false;
    }

    return true;
  }

  clearAuthData(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }
}