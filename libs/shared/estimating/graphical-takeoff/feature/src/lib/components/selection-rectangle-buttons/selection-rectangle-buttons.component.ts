import { Component, effect, EventEmitter, Input, Output } from '@angular/core';
import { SelectionRectangleService, SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MiscFabricGroupType, SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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

 @Output() onSubmit = new EventEmitter<{drawingSnapshotUrl: string}>();
 @Input() drawingPngPath: string = "";

  constructor(
    private selectionRectangleService: SelectionRectangleService,
  ) {

      effect(() => {
        const selectionRectangle: SelectionRectangle = this.selectionRectangleService.selectionRectangle();

        if (!!selectionRectangle) {
          this.showPanel(selectionRectangle);
        }
        else {
          this.hidePanel();
        }
      });
  }

 async onOkButtonClicked(event: MouseEvent) {
     const selectionUrl = await this.selectionRectangleService.getSelectionAsImageUrl(this.drawingPngPath);

    if (!selectionUrl) {
      console.error('No selection rectangle available to submit.');
    }
    else{
      this.onSubmit.emit({drawingSnapshotUrl: selectionUrl});
    }

    event.stopPropagation(); // Prevent event bubbling
  }

  onCancelButtonClicked(event: MouseEvent): void {
   this.selectionRectangleService.cancelSelectionRectangle();
  }

  showPanel(selectionRectangle: SelectionRectangle): void {
    const relativeWidth = selectionRectangle.rectCoords.tr.x - selectionRectangle.rectCoords.tl.x;

    const halfWidth = relativeWidth / 2;
    const leftPosition = (selectionRectangle.rectCoords.bl.x  + halfWidth) - 28;
    const topPosition = selectionRectangle.rectCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
  }
 
  hidePanel(): void {
    this.displayButtonPanel = false;
  }
}
