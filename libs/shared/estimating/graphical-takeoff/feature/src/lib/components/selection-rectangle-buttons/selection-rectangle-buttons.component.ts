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
    private annotationsApi: AnnotationsApi,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private annotationDeleteProcessor: AnnotationDeleteProcessor
  ) {

     effect(() => {
          const annotation = this.sharedGraphicalTakeoffFacade.annotationButtons();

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

  onOkButtonClicked(): void {
    this.annotationDeleteProcessor.deleteObject({...this.selectionRectangle, forceDelete: true},true);
    this.sharedGraphicalTakeoffFacade.cancelSelectionRectangle();
    this.hidePanel();
  }

  // executeAction(action: string): void {
  //   // Handle button actions
  //   switch (action) {
  //     case 'annotate':
  //       // Call the appropriate annotation creation method
  //       // this.annotationsApi.createAnnotation();
  //       break;
  //     case 'edit':
  //       // Edit the selected annotation
  //       // this.sharedGraphicalTakeoffFacade.editSelectedAnnotation();
  //       break;
  //     case 'delete':
  //       // Delete the selected annotation
  //       // this.sharedGraphicalTakeoffFacade.deleteSelectedAnnotation();
  //       break;
  //     default:
  //       console.log('Unknown action:', action);
  //   }
    
  //   // Hide the panel after action
  //   this.displayButtonPanel = false;
  // }

  

  showPanel(annotation): void {
    const relativeWidth = annotation.lineCoords.tr.x - annotation.lineCoords.tl.x;

    const halfWidth = relativeWidth / 2;
    const leftPosition = (annotation.lineCoords.bl.x  + halfWidth) - 59;
    const topPosition = annotation.lineCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
    this.selectionRectangle = annotation;
  }
  // top: 367.4255px;
  //   left: 1117.849px;
  hidePanel(): void {
    this.displayButtonPanel = false;
  }
}
