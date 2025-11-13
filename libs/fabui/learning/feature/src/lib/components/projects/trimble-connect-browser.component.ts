import { Component, OnInit, signal, output, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { 
  ModusWcButton,
  ModusWcLoader,
  ModusWcAlert,
  ModusWcTextInput
} from '@trimble-oss/moduswebcomponents-angular';
import {
  TrimbleConnectService,
  TrimbleConnectFile,
} from '@hcworkspace/fabui/learning/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'fabui-trimble-connect-browser',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcLoader,
    ModusWcAlert,
    ModusWcTextInput
  ],
  template: `
    <div class="trimble-connect-section">
      <!-- Section Header -->
      <div class="section-header">
        <div class="header-left">
          <h2>Trimble Connect Projects</h2>
          <p class="section-subtitle">Browse your Trimble Connect projects and select .trb files to view in 3D</p>
        </div>
      </div>

      <!-- Content (always show - uses Corsa auth) -->
        @if (loading()) {
          <div class="loading-state">
            <modus-wc-loader></modus-wc-loader>
            <p>Loading Trimble Connect projects...</p>
          </div>
        }

        @if (error()) {
          <modus-wc-alert type="error" [message]="error()"></modus-wc-alert>
        }

        @if (!loading() && !error() && !selectedProject()) {
        <!-- Projects Grid (same style as existing projects) -->
        <div class="projects-grid">
          @if (connectProjects().length === 0) {
            <div class="empty-state">
              <i class="modus-icons">folder_open</i>
              <p>No Trimble Connect projects found</p>
            </div>
          }

          @for (project of connectProjects(); track project.id) {
            <div class="project-card" (click)="openProjectDetails(project)">
              <div class="project-thumbnail" [style.background]="getProjectGradient(project)">
                <div class="thumbnail-overlay">
                  <i class="modus-icons">folder</i>
                </div>
              </div>
              <div class="project-content">
                <h3 class="project-title">{{ project.name }}</h3>
                @if (project.description) {
                  <p class="project-description">{{ project.description }}</p>
                }
                <div class="project-meta">
                  <span class="meta-item">
                    <i class="modus-icons">schedule</i>
                    {{ formatDate(project.modifiedOn) }}
                  </span>
                  <span class="meta-item">
                    <i class="modus-icons">cloud</i>
                    Trimble Connect
                  </span>
                </div>
              </div>
            </div>
          }
        </div>
        }

        @if (selectedProject()) {
        <!-- Files View -->
        <div class="files-section">
          <div class="files-header">
            <modus-wc-button 
              button-style="borderless"
              (buttonClick)="deselectProject()">
              <i class="modus-icons">arrow_back</i>
              Back to Projects
            </modus-wc-button>
            <h3>{{ selectedProject()?.name }} - 3D Models</h3>
          </div>

          @if (loadingFiles()) {
            <div class="loading-state">
              <modus-wc-loader></modus-wc-loader>
              <p>Loading files...</p>
            </div>
          }

          @if (!loadingFiles()) {
            <div class="projects-grid">
              @if (projectFiles().length === 0) {
                <div class="empty-state">
                  <i class="modus-icons">description</i>
                  <p>No .trb files found in this project</p>
                </div>
              }

              @for (file of projectFiles(); track file.id) {
                <div class="project-card file-card" (click)="openIn3DViewer(file)">
                  <div class="project-thumbnail file-thumbnail">
                    <div class="thumbnail-overlay">
                      <i class="modus-icons">view_in_ar</i>
                    </div>
                  </div>
                  <div class="project-content">
                    <h3 class="project-title">{{ file.name }}</h3>
                    <div class="project-meta">
                      <span class="meta-item">
                        <i class="modus-icons">insert_drive_file</i>
                        {{ formatFileSize(file.size) }}
                      </span>
                      <span class="meta-item">
                        <i class="modus-icons">category</i>
                        {{ file.type }}
                      </span>
                    </div>
                    <div class="file-action">
                      <modus-wc-button 
                        button-style="fill"
                        color="primary"
                        size="sm">
                        <i class="modus-icons">open_in_new</i>
                        Open in 3D Viewer
                      </modus-wc-button>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
          </div>
        }
    </div>
  `,
  styles: [`
    .trimble-connect-section {
      margin-bottom: 3rem;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 2rem;

      .header-left {
        flex: 1;
      }

      .header-right {
        flex-shrink: 0;
      }

      h2 {
        margin: 0 0 0.5rem;
        font-size: 1.5rem;
        font-weight: 600;
        color: #252a2e;
      }

      .section-subtitle {
        margin: 0;
        font-size: 0.875rem;
        color: #6a6e79;
      }

      .auth-status {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        border-radius: 0.375rem;

        .success-icon {
          color: #059669;
          font-size: 20px;
        }

        span {
          color: #0c4a6e;
          font-size: 0.875rem;
          font-weight: 500;
        }
      }
    }

    .not-auth-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 4rem 2rem;
      text-align: center;
      background: white;
      border-radius: 0.5rem;
      border: 2px dashed #d1d5db;

      i {
        font-size: 64px;
        color: #9ca3af;
        margin-bottom: 0.5rem;
      }

      h3 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: #111827;
      }

      p {
        margin: 0;
        font-size: 0.875rem;
        color: #6b7280;
        max-width: 500px;
      }

      .help-text {
        font-size: 0.75rem;
        color: #9ca3af;
        margin-top: -0.5rem;
      }

      modus-wc-button {
        margin-top: 0.5rem;
      }
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      padding: 3rem;
      text-align: center;
      color: #6a6e79;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 3rem;
      text-align: center;
      color: #6a6e79;

      i {
        font-size: 48px;
        opacity: 0.3;
      }

      p {
        margin: 0;
      }
    }

    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .project-card {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
      }
    }

    .project-thumbnail {
      height: 180px;
      background: linear-gradient(135deg, #0063a3 0%, #004d7f 100%);
      position: relative;
      overflow: hidden;

      .thumbnail-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.2);

        i {
          font-size: 64px;
          color: rgba(255, 255, 255, 0.8);
        }
      }
    }

    .file-thumbnail {
      background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%) !important;
    }

    .project-content {
      padding: 1.25rem;
    }

    .project-title {
      margin: 0 0 0.5rem;
      font-size: 1.125rem;
      font-weight: 600;
      color: #252a2e;
      line-height: 1.4;
    }

    .project-description {
      margin: 0 0 1rem;
      font-size: 0.875rem;
      color: #6a6e79;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .project-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: 1rem;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.75rem;
        color: #90939e;

        i {
          font-size: 16px;
        }
      }
    }

    .file-action {
      margin-top: 1rem;
      
      modus-wc-button {
        width: 100%;
      }
    }

    .files-section {
      margin-top: 2rem;
    }

    .files-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;

      h3 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: #252a2e;
      }
    }
  `]
})
export class TrimbleConnectBrowserComponent implements OnInit {
  connectProjects = signal<ProjectResponse[]>([]);
  projectFiles = signal<TrimbleConnectFile[]>([]);
  selectedProject = signal<ProjectResponse | null>(null);
  loading = signal(false);
  loadingFiles = signal(false);
  error = signal<string | null>(null);

  private destroyRef = inject(DestroyRef);

  constructor(
    private router: Router,
    private trimbleConnectService: TrimbleConnectService,
    private projectsFacade: ProjectsFacade
  ) {
    // Subscribe to projects from shared ProjectsFacade (same as HCUI & LiveCount)
    this.projectsFacade.allUserProjects$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          console.log('📦 Received projects from shared ProjectsFacade:', projects?.length || 0);
          if (projects && projects.length > 0) {
            console.log('   First project:', projects[0].name);
          }
          this.connectProjects.set(projects || []);
          this.loading.set(false);
          this.error.set(null);
        },
        error: (err) => {
          console.error('❌ Error loading projects from facade:', err);
          this.error.set('Failed to load projects from Trimble Connect.');
          this.loading.set(false);
        }
      });
  }

  ngOnInit(): void {
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🚀 TRIMBLE CONNECT BROWSER - Using Shared ProjectsFacade');
    console.log('   Pattern: Same as HCUI & LiveCount');
    console.log('   Authentication: Automatic via HTTP interceptor');
    console.log('   OAuth Scope: Uses Corsa auth token (must have Connect permissions)');
    console.log('   State: NgRx shared state');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    
    this.loading.set(true);
    this.error.set(null);
    
    // Dispatch NgRx action to load projects (same as HCUI & LiveCount)
    console.log('📡 Dispatching loadCustomerProjects() action...');
    this.projectsFacade.loadCustomerProjects();
  }

  openProjectDetails(project: ProjectResponse): void {
    // Navigate to project details page with Trimble Connect project ID
    const slug = this.projectNameToSlug(project.name);
    this.router.navigate(['/projects', 'connect-' + slug], {
      queryParams: {
        connectProjectId: project.id,
        source: 'trimble-connect'
      }
    });
  }

  selectProject(project: ProjectResponse): void {
    this.selectedProject.set(project);
    this.loadProjectFiles(project.id);
  }

  deselectProject(): void {
    this.selectedProject.set(null);
    this.projectFiles.set([]);
  }

  private projectNameToSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async loadProjectFiles(projectId: string): Promise<void> {
    this.loadingFiles.set(true);
    this.error.set(null);

    this.trimbleConnectService.get3DModelFiles(projectId).subscribe({
      next: (files) => {
        console.log(`✅ Loaded ${files.length} 3D model files from Trimble Connect`);
        this.projectFiles.set(files);
        this.loadingFiles.set(false);
      },
      error: (err) => {
        console.error('Failed to load Trimble Connect files:', err);
        this.error.set('Failed to load files from Trimble Connect');
        this.loadingFiles.set(false);
      }
    });
  }

  openIn3DViewer(file: TrimbleConnectFile): void {
    console.log('Opening file in 3D viewer:', file);
    
    // Navigate to 3D viewer with file information
    this.router.navigate(['/3d-viewer'], {
      queryParams: {
        projectId: file.projectId,
        fileId: file.id,
        fileName: file.name,
        filePath: file.path
      }
    });
  }

  formatDate(dateStr: string): string {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(dateStr));
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  getProjectGradient(project: ProjectResponse): string {
    // Generate different gradients based on project ID
    const gradients = [
      'linear-gradient(135deg, #0063a3 0%, #004d7f 100%)',
      'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
      'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
      'linear-gradient(135deg, #00acc1 0%, #006064 100%)',
    ];
    const index = project.id.charCodeAt(project.id.length - 1) % gradients.length;
    return gradients[index];
  }
}

