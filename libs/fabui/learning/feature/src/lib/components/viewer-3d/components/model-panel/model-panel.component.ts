import { Component, signal, output, input, CUSTOM_ELEMENTS_SCHEMA, HostListener, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { 
  ModusWcButton
} from '@trimble-oss/moduswebcomponents-angular';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { Store } from '@ngrx/store';

@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton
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
  modelVisibility = signal<Map<string, boolean>>(new Map([
    ['duct-spool-example.trb', true] // Default model is visible
  ]));
  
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
  
  // Output event when panel is closed
  closed = output<void>();
  
  // Output event when model visibility changes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean }>();
  
  // Output event when TC project is selected
  projectSelected = output<ProjectResponse>();

  private store = inject(Store);
  
  constructor(
    private elementRef: ElementRef,
    private projectsFacade: ProjectsFacade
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
   * Toggle model visibility and load/unload from viewer
   */
  async toggleModelVisibility(modelId: string): Promise<void> {
    const isCurrentlyVisible = this.isModelVisible(modelId);
    const newVisibilityState = !isCurrentlyVisible;
    
    console.log(`🔄 Toggling model "${modelId}" from ${isCurrentlyVisible} to ${newVisibilityState}`);
    
    // Set loading state
    this.modelLoading.update(map => {
      const newMap = new Map(map);
      newMap.set(modelId, true);
      return newMap;
    });
    
    try {
      if (newVisibilityState) {
        // Load the model
        await this.loadModelToViewer(modelId);
      } else {
        // Unload the model
        await this.unloadModelFromViewer(modelId);
      }
      
      // Update visibility state
      this.modelVisibility.update(map => {
        const newMap = new Map(map);
        newMap.set(modelId, newVisibilityState);
        return newMap;
      });
      
      // Emit event to parent component
      this.modelVisibilityChanged.emit({ modelId, visible: newVisibilityState });
      console.log(`✅ Model "${modelId}" ${newVisibilityState ? 'loaded' : 'unloaded'} successfully`);
    } catch (error) {
      console.error(`❌ Failed to ${newVisibilityState ? 'load' : 'unload'} model "${modelId}":`, error);
    } finally {
      // Clear loading state
      this.modelLoading.update(map => {
        const newMap = new Map(map);
        newMap.set(modelId, false);
        return newMap;
      });
    }
  }
  
  /**
   * Load a model from Trimble Connect to the viewer
   */
  private async loadModelToViewer(modelId: string): Promise<void> {
    console.log(`📥 Loading model ${modelId} to viewer...`);
    
    // Find the file in tcFiles
    const file = this.tcFiles().find(f => f.id === modelId);
    if (!file) {
      throw new Error(`File ${modelId} not found in TC files`);
    }
    
    // Get the selected project
    const project = this.selectedProject();
    if (!project) {
      throw new Error('No project selected');
    }
    
    // TODO: Get download URL from Trimble Connect and load into viewer
    // For now, we'll emit an event to the parent component to handle the actual loading
    console.log(`📦 Model to load: ${file.nm} from project ${project.name}`);
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  /**
   * Unload a model from the viewer
   */
  private async unloadModelFromViewer(modelId: string): Promise<void> {
    console.log(`📤 Unloading model ${modelId} from viewer...`);
    
    // TODO: Remove model from viewer
    // For now, we'll emit an event to the parent component to handle the actual unloading
    
    // Simulate unloading delay
    await new Promise(resolve => setTimeout(resolve, 500));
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
   * Check if a model is currently loading/unloading
   */
  isModelLoading(modelId: string): boolean {
    return this.modelLoading().get(modelId) ?? false;
  }

  /**
   * Set loading state for a model (called by parent component)
   */
  setModelLoading(modelId: string, isLoading: boolean): void {
    this.modelLoading.update(map => {
      const newMap = new Map(map);
      newMap.set(modelId, isLoading);
      return newMap;
    });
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

