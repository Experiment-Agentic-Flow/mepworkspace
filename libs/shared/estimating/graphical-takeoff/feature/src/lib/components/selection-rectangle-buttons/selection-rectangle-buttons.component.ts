import { Component, effect } from '@angular/core';
import { forceClosePopupDialogs } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationDeleteProcessor, SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTooltipInfo, MiscFabricGroupType, Viewport } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { take } from 'rxjs';
@Component({
  selector: 'mep-selection-rectangle-buttons',
  templateUrl: './selection-rectangle-buttons.component.html',
  styleUrls: ['./selection-rectangle-buttons.component.scss'],
  standalone: false,
})
export class SelectionRectangleButtonsComponent {
  buttonPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible',
  };
  displayButtonPanel: boolean = false;
  buttonsList: { id: string; label: string; action: string }[] = [];

  selectionRectangle: any;

  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private annotationDeleteProcessor: AnnotationDeleteProcessor
  ) {

      effect(() => {
        const annotation = this.sharedGraphicalTakeoffFacade.selectionRectangleButtons();

        if (annotation?.groupType === MiscFabricGroupType.selectionRectangle) {
          this.showPanel(annotation);
        }
        else {
          this.hidePanel();
        }
      });
    // Initialize with default buttons or load from configuration
    this.buttonsList = [
      { id: 'btn-1', label: 'Annotate', action: 'annotate' },
      { id: 'btn-2', label: 'Edit', action: 'edit' },
      { id: 'btn-3', label: 'Delete', action: 'delete' }
    ];
  }

  onOkButtonClicked(event: MouseEvent): void {
    event.stopPropagation(); // Prevent event bubbling
  }

  onCancelButtonClicked(event: MouseEvent): void {
   this.cancelSelectionRectangle();
  }

  cancelSelectionRectangle(): void {
    if (this.selectionRectangle) {
      this.annotationDeleteProcessor.deleteObject({...this.selectionRectangle, forceDelete: true},true);
      this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle();
    }

    this.selectionRectangle = null;
  }

  showPanel(annotation): void {
    const relativeWidth = annotation.lineCoords.tr.x - annotation.lineCoords.tl.x;

    const halfWidth = relativeWidth / 2;
    const leftPosition = (annotation.lineCoords.bl.x  + halfWidth) - 28;
    const topPosition = annotation.lineCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
    this.selectionRectangle = annotation;
  }
 
  hidePanel(): void {
    this.displayButtonPanel = false;
  }
}
