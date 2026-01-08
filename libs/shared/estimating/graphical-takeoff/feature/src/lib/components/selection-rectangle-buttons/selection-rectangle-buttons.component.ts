import { Component, effect, EventEmitter, input, Output } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangleButtonItem } from '../../models/selection-rectangle-button-item';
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
  isLoading: boolean = false;
  isDesignationCreated: boolean = false;
  buttonItem = input<SelectionRectangleButtonItem>();

  @Output() onSubmit = new EventEmitter<{ drawingSnapshotUrl: string }>();
  @Output() onCancel = new EventEmitter();

  constructor(private selectionRectangleService: SelectionRectangleService) {
    effect(() => {
      const selectionRectangleButtonsItem = this.buttonItem();
      this.isDesignationCreated = selectionRectangleButtonsItem?.aiScheduleSuccess || false;

      if (!!selectionRectangleButtonsItem.selectionRectangle) {
        this.showButtonPanel(selectionRectangleButtonsItem.selectionRectangle);
      } else {
        this.hideButtonPanel();
      }
    });

    effect(() => {
      const aiScheduleSuccess = this.buttonItem().aiScheduleSuccess;

      if (aiScheduleSuccess === true && this.isLoading) {
        this.isLoading = false;
        this.selectionRectangleService.updateSelectionRectangleStyle(
          StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE,
          this.buttonItem().selectionRectangle.id
        );
         
        this.isDesignationCreated = true;
        // Lock all rectangles when a designation is created successfully
        this.selectionRectangleService.lockAllSelectionRectangles();
      }
    });

    effect(() => {
      const noResultsFound = this.buttonItem().noResultsFound;

      if (noResultsFound === true && this.isLoading) {
        this.isLoading = false;
        this.resetSelectionRectangleColor();
        this.isDesignationCreated = false;
      }
    });
  }

  async onOkButtonClicked(event: MouseEvent) {
    this.isLoading = true;
    this.selectionRectangleService.updateSelectionRectangleStyle(
      StyleConstants.SELECTION_RECTANGLE_PROCESSING_STYLE,
      this.buttonItem().selectionRectangle.id
    );

    const selectionUrl = await this.selectionRectangleService.getSelectionAsImageUrl(
      this.buttonItem().drawingPngPath,
      this.buttonItem().selectionRectangle.id
    );

    if (!selectionUrl) {
      console.error('No selection rectangle available to submit.');
      this.resetSelectionRectangleColor();
      this.isLoading = false;
    } else {
      this.onSubmit.emit({ drawingSnapshotUrl: selectionUrl });
    }

    event.stopPropagation(); // Prevent event bubbling
  }

  onCancelButtonClicked(event: MouseEvent): void {
    if (this.isLoading) {
      this.isLoading = false;
      this.resetSelectionRectangleColor();
      this.isDesignationCreated = false;
    } else {
      this.isDesignationCreated = false;
      this.selectionRectangleService.cancelSelectionRectangle(this.buttonItem().selectionRectangle.id);
    }

    console.log('Cancel button clicked for rectangle item id:', this.buttonItem().selectionRectangle.itemId);
    this.onCancel.emit(this.buttonItem().selectionRectangle.itemId);
  }

  showButtonPanel(selectionRectangle: SelectionRectangle): void {
    const relativeWidth = selectionRectangle.rectCoords.tr.x - selectionRectangle.rectCoords.tl.x;
    const halfWidth = relativeWidth / 2;
    let leftPosition: number;

    if (this.isDesignationCreated) {
      leftPosition = selectionRectangle.rectCoords.bl.x;
    } else {
      leftPosition = selectionRectangle.rectCoords.bl.x + halfWidth;
    }

    const topPosition = selectionRectangle.rectCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
  }

  hideButtonPanel(): void {
    this.displayButtonPanel = false;
    this.isDesignationCreated = false;
  }

  resetSelectionRectangleColor(): void {
    this.selectionRectangleService.updateSelectionRectangleStyle(
      StyleConstants.SELECTION_RECTANGLE_STYLE,
      this.buttonItem().selectionRectangle.id
    );
  }
}
