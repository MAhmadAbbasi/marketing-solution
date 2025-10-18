import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-content-create',
  template: `
    <div class="content-create">
      <div class="header">
        <h1>Create Content</h1>
        <button class="btn btn-secondary" (click)="goBack()">Back to Dashboard</button>
      </div>
      
      <div class="form-container">
        <form class="content-form">
          <div class="form-group">
            <label for="title">Content Title</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              class="form-control" 
              placeholder="Enter content title">
          </div>
          
          <div class="form-group">
            <label for="content">Content</label>
            <textarea 
              id="content" 
              name="content" 
              class="form-control" 
              rows="6" 
              placeholder="Write your content here..."></textarea>
          </div>
          
          <div class="form-group">
            <label for="platform">Target Platform</label>
            <select id="platform" name="platform" class="form-control">
              <option value="">Select platform</option>
              <option value="meta">Meta (Facebook/Instagram)</option>
              <option value="tiktok">TikTok</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="scheduleDate">Schedule Date & Time</label>
            <input 
              type="datetime-local" 
              id="scheduleDate" 
              name="scheduleDate" 
              class="form-control">
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="saveDraft()">Save as Draft</button>
            <button type="button" class="btn btn-primary" (click)="schedulePost()">Schedule Post</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .content-create {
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
      min-height: 120px;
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
export class ContentCreateComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit(): void {
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  saveDraft(): void {
    alert('Save as draft functionality - coming soon!');
  }

  schedulePost(): void {
    alert('Schedule post functionality - coming soon!');
  }
}