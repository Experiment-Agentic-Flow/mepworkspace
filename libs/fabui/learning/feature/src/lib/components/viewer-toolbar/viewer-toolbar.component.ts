import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ToolbarButton {
  id: string;
  icon: string;
  label: string;
  action: 'button' | 'toggle' | 'menu';
  active?: boolean;
  menuItems?: ToolbarButton[];
}

@Component({
  selector: 'fabui-viewer-toolbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './viewer-toolbar.component.html',
  styleUrls: ['./viewer-toolbar.component.scss'],
})
export class ViewerToolbarComponent {
  @Input() viewer: any; // Web3DViewer instance
  @Output() toolChanged = new EventEmitter<string>();

  activeTool = signal<string>('select');
  showCameraMenu = signal<boolean>(false);
  showViewMenu = signal<boolean>(false);
  showMeasureMenu = signal<boolean>(false);
  showVisibilityMenu = signal<boolean>(false);

  onToolClick(toolId: string): void {
    this.activeTool.set(toolId);
    this.toolChanged.emit(toolId);
    this.closeAllMenus();
    
    // Handle tool activation directly
    this.handleToolActivation(toolId);
  }

  toggleCameraMenu(): void {
    this.showCameraMenu.update(v => !v);
    this.showViewMenu.set(false);
    this.showMeasureMenu.set(false);
    this.showVisibilityMenu.set(false);
  }

  toggleViewMenu(): void {
    this.showViewMenu.update(v => !v);
    this.showCameraMenu.set(false);
    this.showMeasureMenu.set(false);
    this.showVisibilityMenu.set(false);
  }

  toggleMeasureMenu(): void {
    this.showMeasureMenu.update(v => !v);
    this.showCameraMenu.set(false);
    this.showViewMenu.set(false);
    this.showVisibilityMenu.set(false);
  }

  toggleVisibilityMenu(): void {
    this.showVisibilityMenu.update(v => !v);
    this.showCameraMenu.set(false);
    this.showViewMenu.set(false);
    this.showMeasureMenu.set(false);
  }

  closeAllMenus(): void {
    this.showCameraMenu.set(false);
    this.showViewMenu.set(false);
    this.showMeasureMenu.set(false);
    this.showVisibilityMenu.set(false);
  }

  private handleToolActivation(toolId: string): void {
    if (!this.viewer) {
      console.warn('⚠️ Viewer not available');
      return;
    }

    console.log('🔧 Activating tool:', toolId);

    switch (toolId) {
      case 'select':
        // Activate selection tool
        console.log('✅ Select tool activated');
        break;
      
      case 'area-select':
        // Activate area selection tool
        console.log('✅ Area select tool activated');
        break;
      
      case 'fit-to-view':
        this.fitToView();
        break;
      
      case 'clip-plane':
        console.log('✅ Clip plane tool activated');
        break;
      
      case 'clip-box':
        console.log('✅ Clip box tool activated');
        break;
      
      default:
        console.log('Tool not yet implemented:', toolId);
    }
  }

  setView(preset: string): void {
    if (!this.viewer) return;
    
    console.log('📷 Setting view:', preset);
    
    try {
      // Access the camera and set view
      if (this.viewer.camera && typeof this.viewer.camera.setView === 'function') {
        this.viewer.camera.setView(preset);
      } else {
        console.warn('⚠️ Camera.setView not available');
      }
    } catch (error) {
      console.error('❌ Error setting view:', error);
    }
    
    this.closeAllMenus();
  }

  fitToView(): void {
    if (!this.viewer) return;
    
    console.log('📷 Fitting to view');
    
    try {
      if (this.viewer.camera && typeof this.viewer.camera.fitToView === 'function') {
        this.viewer.camera.fitToView();
      } else {
        console.warn('⚠️ Camera.fitToView not available');
      }
    } catch (error) {
      console.error('❌ Error fitting to view:', error);
    }
  }

  clearMeasurements(): void {
    console.log('🧹 Clearing measurements');
    this.closeAllMenus();
  }

  showAll(): void {
    if (!this.viewer) return;
    
    console.log('👁️ Show all');
    
    try {
      // Show all models
      if (this.viewer.getModels && typeof this.viewer.getModels === 'function') {
        this.viewer.getModels().then((models: any[]) => {
          models.forEach((model: any) => {
            if (model.visible !== undefined) {
              model.visible = true;
            }
          });
          console.log('✅ All models shown');
        });
      }
    } catch (error) {
      console.error('❌ Error showing all:', error);
    }
    
    this.closeAllMenus();
  }

  hideSelected(): void {
    if (!this.viewer) return;
    
    console.log('👁️ Hide selected');
    
    try {
      const selection = this.viewer.selection;
      if (selection) {
        selection.forEach((entities: any, model: any) => {
          entities.forEach((entity: any) => {
            if (entity.visible !== undefined) {
              entity.visible = false;
            }
          });
        });
        console.log('✅ Selected entities hidden');
      }
    } catch (error) {
      console.error('❌ Error hiding selected:', error);
    }
    
    this.closeAllMenus();
  }

  isolateSelected(): void {
    console.log('🎯 Isolate selected');
    // TODO: Implement isolate (hide all except selected)
    this.closeAllMenus();
  }
}

