import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { FSObject } from 'trimble-connect-sdk';
import { isDemoFile } from '../demo-project';

@Component({
  selector: 'fabui-models-tab',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcIconComponent],
  templateUrl: './models-tab.component.html',
  styleUrl: '../model-panel-content/model-panel-content.component.scss'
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
