import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <div class="header">
        <h1>Asentyx Marketing Dashboard</h1>
        <button class="btn btn-logout" (click)="logout()">Logout</button>
      </div>
      
      <div class="stats">
        <div class="stat-card">
          <h3>Campaigns</h3>
          <p>0 Active</p>
        </div>
        <div class="stat-card">
          <h3>Platforms</h3>
          <p>0 Connected</p>
        </div>
        <div class="stat-card">
          <h3>Posts</h3>
          <p>0 Scheduled</p>
        </div>
        <div class="stat-card">
          <h3>Analytics</h3>
          <p>No data</p>
        </div>
      </div>
      
      <div class="actions">
        <button class="action-btn connect" (click)="connectPlatform()">
          <span class="icon">🔗</span>
          Connect Platform
        </button>
        <button class="action-btn campaign" (click)="createCampaign()">
          <span class="icon">📊</span>
          Create Campaign
        </button>
        <button class="action-btn schedule" (click)="schedulePost()">
          <span class="icon">📅</span>
          Schedule Post
        </button>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #eee;
    }
    
    .header h1 {
      margin: 0;
      color: #333;
      font-size: 28px;
    }
    
    .btn-logout {
      padding: 8px 16px;
      background: #f44336;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
    }
    
    .btn-logout:hover {
      background: #d32f2f;
    }
    
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      transition: transform 0.3s ease;
    }
    
    .stat-card:hover {
      transform: translateY(-2px);
    }
    
    .stat-card h3 {
      margin: 0 0 10px 0;
      font-size: 16px;
      opacity: 0.9;
    }
    
    .stat-card p {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
    }
    
    .actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    
    .action-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 30px 20px;
      background: white;
      border: 2px solid #e0e0e0;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 16px;
      font-weight: 500;
      color: #333;
    }
    
    .action-btn:hover {
      border-color: #4285f4;
      background: #f8f9ff;
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(66, 133, 244, 0.15);
    }
    
    .action-btn .icon {
      font-size: 24px;
    }
    
    .action-btn.connect:hover {
      border-color: #ff9800;
      background: #fff8f0;
    }
    
    .action-btn.campaign:hover {
      border-color: #4caf50;
      background: #f1f8e9;
    }
    
    .action-btn.schedule:hover {
      border-color: #9c27b0;
      background: #f3e5f5;
    }
  `]
})
export class DashboardComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit(): void {
  }

  connectPlatform(): void {
    this.router.navigate(['/platform-auth']);
  }

  createCampaign(): void {
    this.router.navigate(['/campaign/create']);
  }

  schedulePost(): void {
    this.router.navigate(['/content/create']);
  }

  logout(): void {
    // Add logout logic here
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}