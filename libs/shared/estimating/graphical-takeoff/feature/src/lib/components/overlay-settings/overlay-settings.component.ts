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

  activeImageToggle;
  overlayImageToggle;
  resetInProgress = false;

  constructor(private canvasManager: CanvasManager){}

  onToggleImage(e, isOverlayImage ) {
    if (!this.resetInProgress){
      if (e.value){
        this.canvasManager.hideImage(isOverlayImage);
      }
      else{
        this.canvasManager.showImage(isOverlayImage);
      }

      if (isOverlayImage){
        this.overlayImageToggle = e.component;
      }else{
        this.activeImageToggle = e.component;
      }
    }
  }

  resetSettings(){
    this.resetInProgress = true;
    this.activeImageToggle?.option('value', false);
    this.overlayImageToggle?.option('value', false);
    this.resetInProgress = false;
  }
}
