import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { FSObject } from 'trimble-connect-sdk';
import { isDemoFile } from '../demo-project';

@Component({
  selector: 'fabui-models-tab',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcIconComponent],
  template: `
    <div class="tab-content">
      <div class="content-header">
        <h4>Project Models</h4>
        <div class="content-actions">
          <modus-wc-button
            variant="borderless"
            color="tertiary"
            size="xs"
            attr.title="Refresh models"
            [disabled]="loadingTCFiles() || !selectedProjectName()"
            (buttonClick)="refreshRequested.emit()">
            <modus-wc-icon name="refresh" decorative size="sm" [class.spinning]="loadingTCFiles()"></modus-wc-icon>
          </modus-wc-button>
          <modus-wc-button
            variant="borderless"
            color="tertiary"
            size="xs"
            attr.title="Upload model"
            (buttonClick)="uploadRequested.emit()">
            <modus-wc-icon name="upload" decorative size="sm"></modus-wc-icon>
          </modus-wc-button>
        </div>
      </div>
      
      <div class="models-list">
        <!-- Search bar -->
        <div class="search-bar">
          <modus-wc-text-input
            size="md"
            placeholder="Search models..."
            [value]="searchTerm()"
            (inputChange)="onSearchChange($event)">
          </modus-wc-text-input>
        </div>
        
        <!-- Loading state -->
        @if (loadingTCFiles()) {
          <div class="loading-state">
            <div class="spinner-icon spinner-large"></div>
            <p>Loading models from Trimble Connect...</p>
          </div>
        }
        
        <!-- Model items from Trimble Connect -->
        @for (file of filteredModelFiles(); track file.id) {
          <div class="model-item" [class.disabled]="!isValid3DModelFile(file)">
            <div class="model-info">
              <div class="model-icon" 
                   [class.has-thumbnail]="getThumbnailUrl(file.id) && !needsConversion(file)" 
                   [class.placeholder]="!getThumbnailUrl(file.id) || needsConversion(file)">
                @if (getThumbnailUrl(file.id) && !needsConversion(file)) {
                  <img [src]="getThumbnailUrl(file.id)" [alt]="file.nm || 'Model thumbnail'" class="thumbnail-image" />
                } @else {
                  <div class="thumbnail-placeholder">
                    <span class="file-extension">{{ getFileExtension(file.nm || '').toUpperCase() }}</span>
                  </div>
                }
              </div>
              <div class="model-details">
                <div class="model-name">
                  {{ file.nm || 'Unnamed' }}
                  @if (!isValid3DModelFile(file)) {
                    <span class="file-type-badge unsupported">{{ getFileExtension(file.nm || '').toUpperCase() }}</span>
                  }
                </div>
                <div class="model-meta">
                  {{ getFileSize(file) }} • {{ getFileSource(file) }}
                  @if (!isValid3DModelFile(file)) {
                    <span class="unsupported-text">• Not supported for 3D viewing</span>
                  }
                </div>
              </div>
            </div>
            <div class="model-actions">
              @if (!isValid3DModelFile(file)) {
                <!-- Unsupported file type - show disabled button -->
                <modus-wc-button
                  variant="borderless"
                  color="tertiary"
                  size="xs"
                  [disabled]="true"
                  attr.title="File type not supported for 3D viewing">
                  <modus-wc-icon name="visibility_off" decorative size="sm"></modus-wc-icon>
                </modus-wc-button>
              } @else if (needsConversion(file) && !isFileConverted(file.id)) {
                <!-- Conversion button for files that need conversion -->
                <modus-wc-button
                  variant="borderless"
                  color="tertiary"
                  size="xs"
                  [disabled]="isFileConversionInProgress(file.id)"
                  [attr.title]="isFileConversionInProgress(file.id) ? 'Converting...' : 'Convert file to viewable format'"
                  (buttonClick)="conversionRequested.emit(file)">
                  @if (isFileConversionInProgress(file.id)) {
                    <div class="spinner-icon"></div>
                  } @else {
                    <modus-wc-icon name="update" decorative size="sm"></modus-wc-icon>
                  }
                </modus-wc-button>
              } @else {
                <!-- Load/unload button (for TRB files or already-converted files) -->
                <modus-wc-button
                  variant="borderless"
                  color="tertiary"
                  size="xs"
                  [class.active]="isModelVisible(file.id)"
                  [disabled]="isModelLoading(file.id)"
                  [attr.title]="isModelLoading(file.id) ? 'Loading...' : (isModelVisible(file.id) ? 'Unload model' : 'Load model')"
                  (buttonClick)="visibilityToggled.emit({ modelId: file.id, fileName: file.nm })">
                  @if (isModelLoading(file.id)) {
                    <div class="spinner-icon"></div>
                  } @else {
                    <modus-wc-icon [name]="isModelVisible(file.id) ? 'visibility_on' : 'visibility_off'" decorative size="sm"></modus-wc-icon>
                  }
                </modus-wc-button>
              }
              
              <modus-wc-button
                variant="borderless"
                color="tertiary"
                size="xs"
                [disabled]="!isValid3DModelFile(file)"
                attr.title="More options"
                (buttonClick)="moreOptionsRequested.emit(file)">
                <modus-wc-icon name="more_vertical" decorative size="sm"></modus-wc-icon>
              </modus-wc-button>
            </div>
          </div>
        }
        
        <!-- Empty state -->
        @if (!loadingTCFiles() && filteredModelFiles().length === 0) {
          <div class="empty-state-compact">
            <modus-wc-icon name="cloud_upload" decorative size="lg"></modus-wc-icon>
            <p>No models found</p>
            <span class="hint">Upload models to {{ selectedProjectName() || 'this project' }} in Trimble Connect</span>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: '../model-panel.component.scss'
})
export class ModelsTabComponent {
  // Inputs
  readonly modelFiles = input<FSObject[]>([]);
  readonly loadingTCFiles = input<boolean>(false);
  readonly selectedProjectName = input<string | null>(null);
  readonly searchTerm = input<string>('');
  readonly fileThumbnails = input<Map<string, string>>(new Map());
  readonly fileConversionStatus = input<Map<string, boolean>>(new Map());
  readonly fileConversionInProgress = input<Map<string, boolean>>(new Map());
  readonly modelVisibility = input<Map<string, boolean>>(new Map());
  readonly modelLoading = input<Map<string, boolean>>(new Map());
  
  // Outputs
  readonly refreshRequested = output<void>();
  readonly uploadRequested = output<void>();
  readonly visibilityToggled = output<{ modelId: string; fileName?: string }>();
  readonly conversionRequested = output<FSObject>();
  readonly moreOptionsRequested = output<FSObject>();
  readonly searchChanged = output<string>();
  
  // Local search term
  private localSearchTerm = signal<string>('');
  
  // Computed: Filtered model files based on search
  readonly filteredModelFiles = computed(() => {
    const files = this.modelFiles();
    const search = this.searchTerm().toLowerCase();
    
    if (!search) {
      return files;
    }
    
    return files.filter(file => 
      (file.nm || '').toLowerCase().includes(search)
    );
  });
  
  onSearchChange(event: any): void {
    const value = typeof event === 'string' 
      ? event 
      : (event.target?.value ?? event.detail?.value ?? event.detail ?? '');
    this.localSearchTerm.set(value);
    this.searchChanged.emit(value);
  }
  
  // Helper methods (delegated from parent)
  getFileExtension(fileName: string): string {
    if (!fileName) return '';
    const parts = fileName.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }
  
  getFileSize(file: FSObject): string {
    if (!file.sz) return 'Unknown size';
    const bytes = file.sz;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  
  isValid3DModelFile(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['trb', 'ifc', 'rvt'].includes(ext);
  }
  
  needsConversion(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['ifc', 'rvt'].includes(ext);
  }
  
  getThumbnailUrl(fileId: string): string | null {
    return this.fileThumbnails().get(fileId) || null;
  }
  
  isFileConverted(fileId: string): boolean {
    return this.fileConversionStatus().get(fileId) || false;
  }
  
  isFileConversionInProgress(fileId: string): boolean {
    return this.fileConversionInProgress().get(fileId) || false;
  }
  
  isModelVisible(modelId: string): boolean {
    return this.modelVisibility().get(modelId) || false;
  }
  
  isModelLoading(modelId: string): boolean {
    return this.modelLoading().get(modelId) || false;
  }

  getFileSource(file: FSObject): string {
    return isDemoFile(file.id) ? 'Demo Model' : 'From Trimble Connect';
  }
}
