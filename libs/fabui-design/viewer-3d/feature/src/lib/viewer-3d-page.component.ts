import { Component, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FEATURE_FLAGS } from '@hcworkspace/fabui-design/shared/util';
import { Viewer3dComponent } from './viewer-3d.component';

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [CommonModule, Viewer3dComponent],
  template: `
    @if (show3DViewer()) {
      <fabui-viewer-3d></fabui-viewer-3d>
    } @else {
      <div class="feature-disabled-message">
        <p>3D Viewer is currently disabled.</p>
      </div>
    }
  `,
  styles: [`
    .feature-disabled-message {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 2rem;
      
      p {
        font-size: 1.125rem;
        color: var(--modus-gray-7, #6a6e79);
      }
    }
  `]
})
export class Viewer3dPageComponent {
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  show3DViewer!: Signal<boolean>;
  
  constructor() {
    // Initialize feature flag in constructor (Mike's pattern)
    this.show3DViewer = this.featureFlagsApi.getFlagStatus(FEATURE_FLAGS.corsaProjectDetails3DViewer);
  }
}
