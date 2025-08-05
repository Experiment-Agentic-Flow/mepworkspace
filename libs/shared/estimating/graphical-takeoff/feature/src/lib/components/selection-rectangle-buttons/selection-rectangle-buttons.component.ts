import { Component, effect } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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

  constructor(
    private selectionRectangleService: SelectionRectangleService,
  ) {

      effect(() => {
        const annotation = this.selectionRectangleService.selectionRectangle();

        if (annotation?.groupType === MiscFabricGroupType.selectionRectangle) {
          this.showPanel(annotation);
        }
        else {
          this.hidePanel();
        }
      });
  }

  onOkButtonClicked(event: MouseEvent): void {
    event.stopPropagation(); // Prevent event bubbling
  }

  onCancelButtonClicked(event: MouseEvent): void {
   this.selectionRectangleService.cancelSelectionRectangle();
  }

  showPanel(annotation): void {
    const relativeWidth = annotation.lineCoords.tr.x - annotation.lineCoords.tl.x;

    const halfWidth = relativeWidth / 2;
    const leftPosition = (annotation.lineCoords.bl.x  + halfWidth) - 28;
    const topPosition = annotation.lineCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
  }
 
  hidePanel(): void {
    this.displayButtonPanel = false;
  }
}
