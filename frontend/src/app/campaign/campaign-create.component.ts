import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-campaign-create',
  template: `
    <div class="campaign-create">
      <div class="header">
        <h1>Create Campaign</h1>
        <button class="btn btn-secondary" (click)="goBack()">Back to Dashboard</button>
      </div>
      
      <div class="form-container">
        <form class="campaign-form">
          <div class="form-group">
            <label for="name">Campaign Name</label>
            <input 
              type="text" 
              id="name" 
              name="name" 
              class="form-control" 
              placeholder="Enter campaign name">
          </div>
          
          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              name="description" 
              class="form-control" 
              rows="4" 
              placeholder="Describe your campaign..."></textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group half">
              <label for="startDate">Start Date</label>
              <input 
                type="date" 
                id="startDate" 
                name="startDate" 
                class="form-control">
            </div>
            
            <div class="form-group half">
              <label for="endDate">End Date</label>
              <input 
                type="date" 
                id="endDate" 
                name="endDate" 
                class="form-control">
            </div>
          </div>
          
          <div class="form-group">
            <label for="platforms">Target Platforms</label>
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" name="platforms" value="meta"> Meta (Facebook/Instagram)
              </label>
              <label class="checkbox-label">
                <input type="checkbox" name="platforms" value="tiktok"> TikTok
              </label>
              <label class="checkbox-label">
                <input type="checkbox" name="platforms" value="linkedin"> LinkedIn
              </label>
            </div>
          </div>
          
          <div class="form-group">
            <label for="budget">Budget (Optional)</label>
            <input 
              type="number" 
              id="budget" 
              name="budget" 
              class="form-control" 
              placeholder="Enter budget amount">
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="saveDraft()">Save as Draft</button>
            <button type="button" class="btn btn-primary" (click)="createCampaign()">Create Campaign</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .campaign-create {
      padding: 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    
    .header h1 {
      margin: 0;
      color: #333;
    }
    
    .form-container {
      background: #f9f9f9;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .form-group {
      margin-bottom: 20px;
    }
    
    .form-row {
      display: flex;
      gap: 20px;
    }
    
    .form-group.half {
      flex: 1;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
    }
    
    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.3s ease;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #4285f4;
      box-shadow: 0 0 0 2px rgba(66, 133, 244, 0.2);
    }
    
    textarea.form-control {
      resize: vertical;
      min-height: 100px;
    }
    
    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: normal;
      cursor: pointer;
    }
    
    .checkbox-label input[type="checkbox"] {
      margin: 0;
    }
    
    .form-actions {
      display: flex;
      gap: 15px;
      margin-top: 30px;
      justify-content: flex-end;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .btn-primary {
      background: #4285f4;
      color: white;
    }
    
    .btn-primary:hover {
      background: #3367d6;
    }
    
    .btn-secondary {
      background: #f1f3f4;
      color: #333;
      border: 1px solid #dadce0;
    }
    
    .btn-secondary:hover {
      background: #e8eaed;
    }
  `]
})
export class CampaignCreateComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit(): void {
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  saveDraft(): void {
    alert('Save as draft functionality - coming soon!');
  }

  createCampaign(): void {
    alert('Create campaign functionality - coming soon!');
  }
}