import { Component, Input } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';

@Component({
  selector: 'mep-overlay-settings',
  templateUrl: './overlay-settings.component.html',
  styleUrls: ['./overlay-settings.component.scss'],
})
export class OverlaySettingsComponent {

  @Input() activeDrawingName: string;
  @Input() overlayDrawingName: string;

  constructor(private canvasManager: CanvasManager){}

  onToggleImage(isOverlayImage, hideOverlay) {
   this.canvasManager.showHideImage(isOverlayImage,hideOverlay);
  }
}
