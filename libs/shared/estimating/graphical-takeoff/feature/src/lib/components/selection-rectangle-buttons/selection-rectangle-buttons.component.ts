import { Component, effect, EventEmitter, input, Output, signal } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangleButtonItem } from '../selection-rectangle-buttons-manager/selection-rectangle-buttons-manager.component';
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
  isLoading = signal(false);
  isDesignationCreated = signal(false);
  buttonItem = input<SelectionRectangleButtonItem>();

  @Output() onSubmit = new EventEmitter<{ drawingSnapshotUrl: string }>();
  @Output() onCancel = new EventEmitter();

  constructor(private selectionRectangleService: SelectionRectangleService) {
    effect(() => {
      const selectionRectangleButtonsItem = this.buttonItem();
      this.isDesignationCreated.set(selectionRectangleButtonsItem?.aiScheduleSuccess || false);

      if (!!selectionRectangleButtonsItem.selectionRectangle) {
        this.showButtonPanel(selectionRectangleButtonsItem.selectionRectangle);
      } else {
        this.hideButtonPanel();
      }
    });

    effect(() => {
      const aiScheduleSuccess = this.buttonItem().aiScheduleSuccess;

      if (aiScheduleSuccess === true && this.isLoading()) {
        this.isLoading.set(false);
        this.selectionRectangleService.updateSelectionRectangleStyle(
          StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE,
          this.buttonItem().selectionRectangle.id
        );
         
        this.isDesignationCreated.set(true);
      }
    });

    effect(() => {
      const noResultsFound = this.buttonItem().noResultsFound;

      if (noResultsFound === true && this.isLoading()) {
        this.isLoading.set(false);
        this.resetSelectionRectangleColor();
        this.isDesignationCreated.set(false);
      }
    });
  }

  async onOkButtonClicked(event: MouseEvent) {
    this.isLoading.set(true);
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
      this.isLoading.set(false);
    } else {
      this.onSubmit.emit({ drawingSnapshotUrl: selectionUrl });
    }

    event.stopPropagation(); // Prevent event bubbling
  }

  onCancelButtonClicked(event: MouseEvent): void {
    if (this.isLoading()) {
      this.isLoading.set(false);
      this.resetSelectionRectangleColor();
      this.isDesignationCreated.set(false);
    } else {
      this.isDesignationCreated.set(false);
      this.selectionRectangleService.cancelSelectionRectangle(this.buttonItem().selectionRectangle.id);
    }

    this.onCancel.emit();
  }

  showButtonPanel(selectionRectangle: SelectionRectangle): void {
    const relativeWidth = selectionRectangle.rectCoords.tr.x - selectionRectangle.rectCoords.tl.x;
    const halfWidth = relativeWidth / 2;
    let leftPosition: number;

    if (this.isDesignationCreated()) {
      leftPosition = selectionRectangle.rectCoords.bl.x;
    } else {
      leftPosition = (selectionRectangle.rectCoords.bl.x + halfWidth) - 28;
    }

    const topPosition = selectionRectangle.rectCoords.bl.y;

    this.buttonPanelPosition.left = leftPosition + 'px';
    this.buttonPanelPosition.top = topPosition + 'px';
    this.displayButtonPanel = true;
  }

  hideButtonPanel(): void {
    this.displayButtonPanel = false;
    this.isDesignationCreated.set(false);
  }

  resetSelectionRectangleColor(): void {
    this.selectionRectangleService.updateSelectionRectangleStyle(
      StyleConstants.SELECTION_RECTANGLE_STYLE,
      this.buttonItem().selectionRectangle.id
    );
  }
}
