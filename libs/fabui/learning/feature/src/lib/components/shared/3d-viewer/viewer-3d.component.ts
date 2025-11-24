import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, signal, CUSTOM_ELEMENTS_SCHEMA, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

interface ModelFile {
  id: string;
  name: string;
  type: string;
  url?: string;
}

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [CommonModule, ModusWcButton, ModusWcIcon],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss'],
})
export class Viewer3dComponent implements OnInit, OnDestroy {
  @Input() models: ModelFile[] = [];
  @Input() viewName?: string;
  @Output() close = new EventEmitter<void>();

  // Viewer state
  isLoading = signal(true);
  isFullscreen = signal(false);
  errorMessage = signal<string | null>(null);
  selectedModel = signal<ModelFile | null>(null);

  // Viewer controls state
  showNavigationHelp = signal(false);

  constructor() {
    // When models change, select the first model automatically
    effect(() => {
      if (this.models.length > 0 && !this.selectedModel()) {
        this.selectedModel.set(this.models[0]);
      }
    });
  }

  ngOnInit(): void {
    // Initialize Trimble Connect Viewer
    this.initializeViewer();
  }

  ngOnDestroy(): void {
    // Cleanup viewer resources
    this.cleanupViewer();
  }

  private initializeViewer(): void {
    // TODO: Initialize Trimble Connect Viewer SDK
    // For now, simulate loading
    setTimeout(() => {
      this.isLoading.set(false);
      if (this.models.length === 0) {
        this.errorMessage.set('No models available to display');
      }
    }, 1500);
  }

  private cleanupViewer(): void {
    // TODO: Cleanup Trimble Connect Viewer resources
  }

  onClose(): void {
    this.close.emit();
  }

  onToggleFullscreen(): void {
    this.isFullscreen.update(v => !v);
    // TODO: Implement actual fullscreen API
  }

  onResetView(): void {
    // TODO: Reset camera to default position
  }

  onToggleNavigationHelp(): void {
    this.showNavigationHelp.update(v => !v);
  }

  onSelectModel(model: ModelFile): void {
    this.selectedModel.set(model);
    this.isLoading.set(true);
    // TODO: Load the selected model in viewer
    setTimeout(() => {
      this.isLoading.set(false);
    }, 500);
  }

  onFitToView(): void {
    // TODO: Fit model to viewport
  }

  onZoomIn(): void {
    // TODO: Zoom in
  }

  onZoomOut(): void {
    // TODO: Zoom out
  }
}

