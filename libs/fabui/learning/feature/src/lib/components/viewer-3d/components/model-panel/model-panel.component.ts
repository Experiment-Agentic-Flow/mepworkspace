import { Component, signal, output, input, CUSTOM_ELEMENTS_SCHEMA, HostListener, ElementRef, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { 
  ModusWcButton,
  ModusWcProgress
} from '@trimble-oss/moduswebcomponents-angular';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { Inject } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';

@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcProgress
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './model-panel.component.html',
  styleUrls: ['./model-panel.component.scss'],
})
export class ModelPanelComponent {
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  
  // Current active tab
  activeTab = signal<'models' | 'assemblies' | 'workPackages'>('models');
  
  // Model visibility states (modelId -> visible)
  modelVisibility = signal<Map<string, boolean>>(new Map());
  
  // Loading states for each model (modelId -> isLoading)
  modelLoading = signal<Map<string, boolean>>(new Map());
  
  // Panel width for resizing
  panelWidth = signal<number>(374); // Default width in pixels
  
  // Resize state
  private isResizing = false;
  private startX = 0;
  private startWidth = 0;
  
  // Trimble Connect project selection state  
  tcProjects = signal<ProjectResponse[]>([]);
  selectedProject = signal<ProjectResponse | null>(null);
  showProjectDropdown = signal<boolean>(false);
  loadingProjects = signal<boolean>(false);
  
  // Trimble Connect files/models from selected project
  tcFiles = signal<FSObject[]>([]);
  loadingTCFiles = signal<boolean>(false);
  
  // Model conversion tracking (fileId -> conversionStatus)
  modelConversionStatus = signal<Map<string, 'not-converted' | 'converting' | 'converted'>>(new Map());
  
  // Thumbnail URLs for files (fileId -> thumbnail URL)
  fileThumbnails = signal<Map<string, string>>(new Map());
  
  // Computed: Check if there are any 3D model files (TRB, IFC, or RVT)
  has3DModelFiles = computed(() => {
    const files = this.tcFiles();
    return files.some(file => {
      const ext = this.getFileExtension(file.nm || '');
      return ['trb', 'ifc', 'rvt'].includes(ext);
    });
  });
  
  // Output event when panel is closed
  closed = output<void>();
  
  // Output event when model visibility changes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean }>();
  
  // Output event when TC project is selected
  projectSelected = output<ProjectResponse>();

  private store = inject(Store);
  
  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade,
    private httpClient: HttpClient,
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string
  ) {
    console.log('🔧 ModelPanelComponent: constructor - subscribing to TC projects');
    
    // Subscribe to Trimble Connect projects from NgRx store
    this.projectsFacade.allUserProjects$
      .pipe(takeUntilDestroyed())
      .subscribe((projects) => {
        console.log('📦 TC Projects received:', projects.length, projects);
        this.tcProjects.set(projects);
        this.loadingProjects.set(false);
        
        // Auto-select first project if none selected and projects available
        if (!this.selectedProject() && projects.length > 0) {
          this.selectedProject.set(projects[0]);
          this.projectSelected.emit(projects[0]);
          console.log('✅ Auto-selected first TC project:', projects[0].name);
          
          // Load files for the auto-selected project
          this.loadProjectFiles(projects[0].id);
        }
      });
    
    // Subscribe to Trimble Connect files/folders from NgRx store
    this.projectsFacade.filesAndFolders$
      .pipe(takeUntilDestroyed())
      .subscribe((files) => {
        console.log('📁 TC Files received:', files?.length || 0, files);
        
        // Debug: Show file types
        if (files && files.length > 0) {
          const fileTypes = files.map(f => ({ name: f.nm, type: f.tp, isFile: f.tp?.toLowerCase() === 'file' }));
          console.log('📋 File types breakdown:', fileTypes);
          
          const actualFiles = files.filter(f => f.tp?.toLowerCase() === 'file');
          console.log('📄 Actual files (not folders):', actualFiles.length, actualFiles);
        }
        
        this.tcFiles.set(files || []);
        this.loadingTCFiles.set(false);
        
        // Load thumbnails for model files
        if (files && files.length > 0) {
          const modelFiles = files.filter(f => {
            const ext = this.getFileExtension(f.nm || '');
            return ['trb', 'ifc', 'rvt'].includes(ext) && f.tp?.toLowerCase() === 'file';
          });
          
          modelFiles.forEach(file => {
            this.loadThumbnail(file.id);
          });
        }
      });
  }

  /**
   * Toggle panel open/close
   */
  /**
   * Toggle the panel open/close
   */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open the panel
   */
  open(): void {
    this.isOpen.set(true);
    
    // Load Trimble Connect projects when panel opens if not already loaded
    if (this.tcProjects().length === 0) {
      console.log('🚀 Loading TC projects...');
      this.loadingProjects.set(true);
      this.projectsFacade.loadCustomerProjects();
    } else {
      console.log('✅ TC projects already loaded:', this.tcProjects().length);
    }
  }

  /**
   * Close the panel
   */
  close(): void {
    this.isOpen.set(false);
    this.closed.emit();
  }

  /**
   * Load files/models for a specific Trimble Connect project
   */
  loadProjectFiles(projectId: string): void {
    console.log('📂 Loading files for TC project:', projectId);
    this.loadingTCFiles.set(true);
    
    // First, set the selected project in the NgRx store
    console.log('📝 Dispatching selectProject action with ID:', projectId);
    this.store.dispatch(ProjectsActions.selectProject(projectId));
    
    // Wait a bit for the store to update, then fetch the files
    // (effect will use selectedProject$ from store)
    setTimeout(() => {
      console.log('🔄 Calling getFilesAndFolders after delay...');
      this.projectsFacade.getFilesAndFolders();
    }, 100);
  }

  /**
   * Get model files from TC files (filter for 3D model file types)
   * Note: FSObject uses 'tp' property for type, and can be 'file', 'folder', 'FILE', or 'FOLDER'
   * Files can be nested in folders, but the API returns a flat list
   */
  getModelFiles(): FSObject[] {
    const modelExtensions = ['.ifc', '.trb', '.rvt', '.nwd', '.nwc', '.dwg', '.dxf', '.skp', '.3dm', '.fbx', '.obj', '.stl', '.stp', '.step'];
    return this.tcFiles().filter(file => {
      // Check if it's a file (not a folder) - handle both lowercase and uppercase
      const fileType = file.tp?.toLowerCase();
      if (fileType !== 'file') return false;
      
      // Check if the file name has a model extension
      const fileName = (file.nm || '').toLowerCase();
      return modelExtensions.some(ext => fileName.endsWith(ext));
    });
  }

  /**
   * Get file size in human-readable format
   * FSObject uses 'sz' property for size in bytes
   */
  getFileSize(file: FSObject): string {
    const bytes = file.sz || 0;
    if (!bytes) return 'Unknown size';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  }

  /**
   * Switch to a specific tab
   */
  switchTab(tab: 'models' | 'assemblies' | 'workPackages'): void {
    this.activeTab.set(tab);
  }

  /**
   * Toggle model visibility and emit event to parent viewer
   */
  toggleModelVisibility(modelId: string): void {
    // Check if file needs conversion first
    const file = this.tcFiles().find(f => f.id === modelId);
    if (file && this.needsConversion(file) && !this.isModelReadyToLoad(file)) {
      console.warn(`⚠️ Cannot load ${file.nm || 'Unknown'}: File needs conversion first`);
      console.warn(`   Click the "Convert" button (transform icon) to convert this ${this.getFileExtension(file.nm || '').toUpperCase()} file to TRB format`);
      return; // Don't proceed with loading
    }
    
    const isCurrentlyVisible = this.isModelVisible(modelId);
    const newVisibilityState = !isCurrentlyVisible;
    
    console.log(`🔄 Toggling model "${modelId}" from ${isCurrentlyVisible} to ${newVisibilityState}`);
    
    // Set loading state immediately for instant UI feedback
    const newLoadingMap = new Map(this.modelLoading());
    newLoadingMap.set(modelId, true);
    this.modelLoading.set(newLoadingMap);
    console.log(`✅ Loading state set in toggleModelVisibility, map size: ${newLoadingMap.size}`);
    
    // Emit event to parent component to handle loading/unloading
    this.modelVisibilityChanged.emit({ modelId, visible: newVisibilityState });
  }
  
  /**
   * Request model conversion for IFC/RVT files
   * Trimble Connect automatically converts models when uploaded.
   * This method checks the file's processing status and polls until ready.
   */
  async requestModelConversion(fileId: string): Promise<void> {
    const file = this.tcFiles().find(f => f.id === fileId);
    if (!file) {
      console.error(`❌ File not found: ${fileId}`);
      return;
    }
    
    const fileName = file.nm || 'Unknown';
    const ext = this.getFileExtension(fileName);
    
    console.log(`🔄 Checking conversion status for ${fileName} (${ext.toUpperCase()})`);
    console.log(`   Trimble Connect automatically converts IFC/RVT files when uploaded`);
    console.log(`   Checking if file has been processed yet...`);
    
    // Set conversion status to 'converting'
    const newStatusMap = new Map(this.modelConversionStatus());
    newStatusMap.set(fileId, 'converting');
    this.modelConversionStatus.set(newStatusMap);
    
    try {
      // Start polling to check if the file has been processed by Trimble Connect
      this.pollFileProcessingStatus(fileId, fileName);
      
    } catch (error) {
      console.error(`❌ Error checking file status:`, error);
      
      // Reset conversion status on error
      const statusMap = new Map(this.modelConversionStatus());
      statusMap.delete(fileId);
      this.modelConversionStatus.set(statusMap);
      
      alert(`Failed to check conversion status for ${fileName}. Please try again.`);
    }
  }
  
  /**
   * Poll Trimble Connect to check if file has been processed and is ready for viewing
   * For IFC/RVT files, Trimble Connect automatically generates a web-viewable version
   */
  private async pollFileProcessingStatus(fileId: string, fileName: string, attempt: number = 0): Promise<void> {
    const maxAttempts = 120; // Poll for up to 10 minutes (120 * 5 seconds)
    
    if (attempt >= maxAttempts) {
      console.warn(`⚠️ File processing check timed out for ${fileName}`);
      console.warn(`   The file may still be processing. Try refreshing the page later.`);
      const statusMap = new Map(this.modelConversionStatus());
      statusMap.delete(fileId);
      this.modelConversionStatus.set(statusMap);
      alert(`Conversion is taking longer than expected for ${fileName}. Please refresh the page and try again later.`);
      return;
    }
    
    try {
      // Get file metadata to check processing status
      // Trimble Connect API: GET /files/{fileId}
      const fileMetadata = await this.httpClient.get<any>(
        `${this.connectURI}/files/${fileId}`
      ).toPromise();
      
      console.log(`📊 File processing status check (attempt ${attempt + 1}/${maxAttempts}):`, {
        fileName,
        fileId,
        status: fileMetadata?.status,
        hasViewerData: !!fileMetadata?.viewerData
      });
      
      // Check if file has been processed and has viewer data
      // Different Trimble Connect versions may use different properties
      const isProcessed = fileMetadata?.status === 'processed' || 
                         fileMetadata?.status === 'ready' ||
                         fileMetadata?.viewerData != null ||
                         fileMetadata?.viewables != null;
      
      if (isProcessed) {
        // File is ready for viewing
        const statusMap = new Map(this.modelConversionStatus());
        statusMap.set(fileId, 'converted');
        this.modelConversionStatus.set(statusMap);
        console.log(`✅ File processing complete for ${fileName}`);
        console.log(`   Model can now be loaded in the 3D viewer`);
      } else if (fileMetadata?.status === 'failed' || fileMetadata?.status === 'error') {
        // Processing failed
        console.error(`❌ File processing failed for ${fileName}`);
        const statusMap = new Map(this.modelConversionStatus());
        statusMap.delete(fileId);
        this.modelConversionStatus.set(statusMap);
        alert(`Processing failed for ${fileName}. The file may be corrupted or in an unsupported format.`);
      } else {
        // Still processing, poll again
        console.log(`⏳ File still processing, checking again in 5 seconds...`);
        setTimeout(() => {
          this.pollFileProcessingStatus(fileId, fileName, attempt + 1);
        }, 5000); // Poll every 5 seconds
      }
    } catch (error: any) {
      console.error(`❌ Error checking file processing status:`, error);
      
      // If we get a 404 or other error, the file might not support viewer APIs
      // Try to load it anyway - the viewer might handle it
      if (attempt > 3) {
        console.warn(`⚠️ Could not verify processing status, marking as converted to attempt load`);
        const statusMap = new Map(this.modelConversionStatus());
        statusMap.set(fileId, 'converted');
        this.modelConversionStatus.set(statusMap);
      } else {
        // Retry
        setTimeout(() => {
          this.pollFileProcessingStatus(fileId, fileName, attempt + 1);
        }, 5000);
      }
    }
  }

  /**
   * Check if a model is visible (loaded in viewer)
   * TC models default to hidden (false), local models default to visible (true)
   */
  isModelVisible(modelId: string): boolean {
    // Check if this is a TC model (FSObject ID) or local model (file path)
    const isTCModel = this.tcFiles().some(f => f.id === modelId);
    
    // TC models default to hidden, local models default to visible
    const defaultVisibility = !isTCModel;
    
    return this.modelVisibility().get(modelId) ?? defaultVisibility;
  }
  
  /**
   * Get file extension from file name
   */
  getFileExtension(fileName: string): string {
    return fileName.split('.').pop()?.toLowerCase() || '';
  }
  
  /**
   * Check if a file needs conversion (IFC, RVT, SKP, Tekla)
   */
  needsConversion(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext);
  }
  
  /**
   * Check if a file is a valid 3D model file (TRB, IFC, or RVT)
   * Files that are not these types should be disabled
   */
  isValid3DModelFile(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    return ['trb', 'ifc', 'rvt'].includes(ext);
  }
  
  /**
   * Load thumbnail for a file from Trimble Connect
   */
  async loadThumbnail(fileId: string): Promise<void> {
    try {
      // Get file details with thumbnail URL
      const response = await this.httpClient.get<{ id: string; versionId: string; thumbnailUrl: string[] }>(
        `${this.connectURI}/files/${fileId}?tokenThumburl=true`
      ).toPromise();
      
      if (response && response.thumbnailUrl && response.thumbnailUrl.length > 0) {
        const thumbnailUrl = response.thumbnailUrl[0];
        
        // Update the thumbnails map
        const newThumbnails = new Map(this.fileThumbnails());
        newThumbnails.set(fileId, thumbnailUrl);
        this.fileThumbnails.set(newThumbnails);
      }
    } catch (error) {
      console.warn(`⚠️ Failed to load thumbnail for file ${fileId}:`, error);
    }
  }
  
  /**
   * Get thumbnail URL for a file
   */
  getThumbnailUrl(fileId: string): string | null {
    return this.fileThumbnails().get(fileId) || null;
  }
  
  /**
   * Check if model is ready to load (TRB or already converted)
   */
  isModelReadyToLoad(file: FSObject): boolean {
    const fileName = file.nm || '';
    const ext = this.getFileExtension(fileName);
    
    // TRB files can be loaded directly
    if (ext === 'trb') {
      return true;
    }
    
    // Check if IFC/RVT has been converted
    const status = this.modelConversionStatus().get(file.id);
    return status === 'converted';
  }
  
  /**
   * Get conversion status for a model
   */
  getConversionStatus(fileId: string): 'not-converted' | 'converting' | 'converted' | null {
    return this.modelConversionStatus().get(fileId) || null;
  }

  /**
   * Check if a model is currently loading/unloading
   */
  isModelLoading(modelId: string): boolean {
    const map = this.modelLoading();
    const isLoading = map.get(modelId) ?? false;
    return isLoading;
  }

  /**
   * Set loading state for a model (called by parent component)
   */
  setModelLoading(modelId: string, isLoading: boolean): void {
    console.log(`📝 setModelLoading called: modelId=${modelId}, isLoading=${isLoading}`);
    const currentMap = this.modelLoading();
    const newMap = new Map(currentMap);
    newMap.set(modelId, isLoading);
    console.log(`📝 Updated modelLoading map:`, Array.from(newMap.entries()));
    this.modelLoading.set(newMap); // Use .set() to ensure signal detects the change
  }

  /**
   * Start resizing the panel
   */
  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this.startX = event.clientX;
    this.startWidth = this.panelWidth();
    
    // Add global listeners
    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
  }

  /**
   * Handle resize move
   */
  private onResizeMove = (event: MouseEvent): void => {
    if (!this.isResizing) return;
    
    const deltaX = event.clientX - this.startX; // Positive delta = wider panel (cursor moves right)
    const newWidth = Math.max(280, Math.min(800, this.startWidth + deltaX)); // Min 280px, Max 800px
    this.panelWidth.set(newWidth);
  };

  /**
   * Stop resizing
   */
  private onResizeEnd = (): void => {
    this.isResizing = false;
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  };

  /**
   * Get display name for selected project
   */
  getSelectedProjectName(): string {
    const project = this.selectedProject();
    return project ? project.name : 'Select a Project';
  }

  /**
   * Toggle project dropdown visibility
   */
  toggleProjectDropdown(): void {
    this.showProjectDropdown.update(value => !value);
  }

  /**
   * Select a TC project from dropdown
   */
  selectProjectFromDropdown(project: ProjectResponse): void {
    this.selectedProject.set(project);
    this.showProjectDropdown.set(false);
    this.projectSelected.emit(project);
    console.log(`✅ Selected TC project: ${project.name} (${project.id})`);
    
    // Load files for the newly selected project
    this.loadProjectFiles(project.id);
  }

  /**
   * Close dropdown when clicking outside
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const clickedInside = this.elementRef.nativeElement.contains(target);
    
    if (!clickedInside && this.showProjectDropdown()) {
      this.showProjectDropdown.set(false);
    }
  }
}

