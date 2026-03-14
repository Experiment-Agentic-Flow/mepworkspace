import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FEATURE_FLAGS } from '@hcworkspace/fabui-design/shared/util';
import { Viewer3dComponent } from './viewer-3d.component';

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [CommonModule, Viewer3dComponent],
  templateUrl: './viewer-3d-page.component.html',
  styleUrls: ['./viewer-3d-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Viewer3dPageComponent {
  private featureFlagsApi = inject(FeatureFlagsApi);

  show3DViewer!: Signal<boolean>;

  constructor() {
    // Initialize feature flag in constructor (Mike's pattern)
    this.show3DViewer = this.featureFlagsApi.getFlagStatus(FEATURE_FLAGS.corsaProjectDetails3DViewer);
  }
}
