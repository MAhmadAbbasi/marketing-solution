import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-platform-auth',
  templateUrl: './platform-auth.component.html',
  styleUrls: ['./platform-auth.component.scss']
})
export class PlatformAuthComponent implements OnInit {
  supportedPlatforms: string[] = [];
  connectedAccounts: any[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  
  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Check for auth callback parameters
    this.route.queryParams.subscribe(params => {
      const { code, state, error } = params;
      
      if (code && state) {
        this.handleAuthCallback(code, state);
      } else if (error) {
        this.errorMessage = `Authentication failed: ${error}`;
      }
      
      this.loadSupportedPlatforms();
      this.loadConnectedAccounts();
    });
  }

  loadSupportedPlatforms() {
    this.http.get<string[]>(`${environment.apiUrl}/api/platforms`)
      .subscribe({
        next: (platforms) => {
          this.supportedPlatforms = platforms;
        },
        error: (error) => {
          console.error('Failed to load supported platforms', error);
          this.errorMessage = 'Failed to load supported platforms';
        }
      });
  }

  loadConnectedAccounts() {
    this.http.get<any[]>(`${environment.apiUrl}/api/platforms/accounts`)
      .subscribe({
        next: (accounts) => {
          this.connectedAccounts = accounts;
        },
        error: (error) => {
          console.error('Failed to load connected accounts', error);
          this.errorMessage = 'Failed to load connected accounts';
        }
      });
  }

  connectPlatform(platform: string) {
    this.isLoading = true;
    this.errorMessage = null;
    
    // The redirectUri should be the URL of this component
    const redirectUri = `${window.location.origin}/platform-auth`;
    
    // Get auth URL from the backend
    this.http.get<{ authUrl: string }>(`${environment.apiUrl}/api/platforms/${platform}/auth-url`, {
      params: { redirectUri }
    })
      .subscribe({
        next: (response) => {
          // Redirect the user to the platform's auth page
          window.location.href = response.authUrl;
        },
        error: (error) => {
          console.error(`Failed to get auth URL for ${platform}`, error);
          this.errorMessage = `Failed to connect to ${platform}`;
          this.isLoading = false;
        }
      });
  }

  handleAuthCallback(code: string, state: string) {
    this.isLoading = true;
    this.errorMessage = null;
    
    // Extract platform from state (e.g., "facebook", "instagram")
    const platform = state.toLowerCase();
    
    // The redirectUri should match what was used to generate the auth URL
    const redirectUri = `${window.location.origin}/platform-auth`;
    
    this.http.post<any>(`${environment.apiUrl}/platforms/${platform}/auth-callback`, {
      code,
      redirectUri
    })
      .subscribe({
        next: (response) => {
          this.successMessage = `Successfully connected to ${platform}!`;
          this.loadConnectedAccounts();
          this.isLoading = false;
          
          // Clear URL parameters
          this.router.navigate(['/platform-auth']);
        },
        error: (error) => {
          console.error(`Failed to complete ${platform} authentication`, error);
          this.errorMessage = `Failed to connect to ${platform}: ${error.error?.message || error.message}`;
          this.isLoading = false;
        }
      });
  }

  disconnectAccount(accountId: string, platformName: string) {
    if (confirm(`Are you sure you want to disconnect your ${platformName} account?`)) {
      this.isLoading = true;
      this.errorMessage = null;
      
      this.http.post<any>(`${environment.apiUrl}/platforms/accounts/${accountId}/disconnect`, {})
        .subscribe({
          next: () => {
            this.successMessage = `Successfully disconnected ${platformName} account`;
            this.loadConnectedAccounts();
            this.isLoading = false;
          },
          error: (error) => {
            console.error(`Failed to disconnect ${platformName} account`, error);
            this.errorMessage = `Failed to disconnect account: ${error.error?.message || error.message}`;
            this.isLoading = false;
          }
        });
    }
  }

  refreshAccount(accountId: string, platformName: string) {
    this.isLoading = true;
    this.errorMessage = null;
    
    this.http.post<any>(`${environment.apiUrl}/platforms/accounts/${accountId}/refresh`, {})
      .subscribe({
        next: () => {
          this.successMessage = `Successfully refreshed ${platformName} account tokens`;
          this.isLoading = false;
        },
        error: (error) => {
          console.error(`Failed to refresh ${platformName} account tokens`, error);
          this.errorMessage = `Failed to refresh account: ${error.error?.message || error.message}`;
          this.isLoading = false;
        }
      });
  }
  
  getPlatformIcon(platform: string): string {
    switch (platform.toLowerCase()) {
      case 'facebook':
        return 'fab fa-facebook';
      case 'instagram':
        return 'fab fa-instagram';
      case 'tiktok':
        return 'fab fa-tiktok';
      case 'linkedin':
        return 'fab fa-linkedin';
      case 'whatsapp':
        return 'fab fa-whatsapp';
      case 'youtube':
        return 'fab fa-youtube';
      default:
        return 'fas fa-globe';
    }
  }
  
  clearMessages() {
    this.errorMessage = null;
    this.successMessage = null;
  }
}