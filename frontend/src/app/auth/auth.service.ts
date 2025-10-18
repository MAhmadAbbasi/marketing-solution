import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  private tokenExpirationTimer: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.currentUserSubject = new BehaviorSubject<any>(this.getUserFromLocalStorage());
    this.currentUser = this.currentUserSubject.asObservable();
    
    // Check token expiration on init
    if (this.isAuthenticated()) {
      this.setTokenExpirationTimer();
    }
  }

  public get currentUserValue(): any {
    return this.currentUserSubject.value;
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/auth/register`, userData)
      .pipe(
        tap(response => {
          this.handleAuthentication(response);
        })
      );
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/auth/login`, { email, password })
      .pipe(
        tap(response => {
          this.handleAuthentication(response);
        })
      );
  }

  logout(): void {
    // Clear auth data
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('token_expiry');
    this.currentUserSubject.next(null);
    
    if (this.tokenExpirationTimer) {
      clearTimeout(this.tokenExpirationTimer);
      this.tokenExpirationTimer = null;
    }
    
    // Redirect to login
    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    
    if (!refreshToken) {
      return of(null);
    }
    
    return this.http.post<any>(`${environment.apiUrl}/api/auth/refresh-token`, { refreshToken })
      .pipe(
        tap(response => {
          if (response && response.accessToken) {
            this.updateTokenData(response);
          }
        }),
        catchError(error => {
          console.error('Error refreshing token', error);
          this.logout();
          return of(null);
        })
      );
  }

  isAuthenticated(): boolean {
    const user = this.currentUserValue;
    const token = this.getToken();
    const expiry = this.getTokenExpiry();
    
    if (!user || !token) {
      return false;
    }
    
    // Check if token is expired
    if (expiry && new Date(expiry) < new Date()) {
      this.logout();
      return false;
    }
    
    return true;
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  private getRefreshToken(): string | null {
    const user = this.getUserFromLocalStorage();
    return user?.refreshToken || null;
  }

  private getTokenExpiry(): string | null {
    return localStorage.getItem('token_expiry');
  }

  private handleAuthentication(response: any): void {
    if (response && response.access_token && response.user) {
      // Store user and token data
      const userData = {
        id: response.user.id,
        email: response.user.email,
        firstName: response.user.firstName,
        lastName: response.user.lastName,
        refreshToken: response.refreshToken
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('access_token', response.access_token);
      
      // Calculate token expiry (JWT expiration is typically 1 hour)
      const expiryDate = new Date(
        new Date().getTime() + 3600 * 1000 // 1 hour
      );
      localStorage.setItem('token_expiry', expiryDate.toISOString());
      this.setTokenExpirationTimer();
      
      this.currentUserSubject.next(userData);
    }
  }

  private updateTokenData(response: any): void {
    // Update token data
    localStorage.setItem('access_token', response.access_token);
    
    if (response.expiresIn) {
      const expiryDate = new Date(
        new Date().getTime() + response.expiresIn * 1000
      );
      localStorage.setItem('token_expiry', expiryDate.toISOString());
      this.setTokenExpirationTimer();
    }
    
    // Update user data if provided
    if (response.user) {
      const userData = {
        ...this.currentUserValue,
        ...response.user,
        refreshToken: response.refreshToken || this.currentUserValue?.refreshToken
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      this.currentUserSubject.next(userData);
    }
  }

  private getUserFromLocalStorage(): any {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  }

  private setTokenExpirationTimer(): void {
    const expiry = this.getTokenExpiry();
    
    if (!expiry) {
      return;
    }
    
    const expiryDate = new Date(expiry);
    const expiryTime = expiryDate.getTime() - new Date().getTime();
    
    // Clear any existing timer
    if (this.tokenExpirationTimer) {
      clearTimeout(this.tokenExpirationTimer);
    }
    
    // Set timer to refresh token 5 minutes before expiry
    const refreshTime = expiryTime - (5 * 60 * 1000);
    
    if (refreshTime > 0) {
      this.tokenExpirationTimer = setTimeout(() => {
        this.refreshToken().subscribe();
      }, refreshTime);
    } else {
      // Token is already close to expiry, refresh immediately
      this.refreshToken().subscribe();
    }
  }
}