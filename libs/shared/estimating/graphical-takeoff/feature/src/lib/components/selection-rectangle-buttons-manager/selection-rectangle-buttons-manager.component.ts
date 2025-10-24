import { Component, effect, EventEmitter, input, Input, Output, signal, SimpleChanges } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-selection-rectangle-buttons-manager',
  templateUrl: './selection-rectangle-buttons-manager.component.html',
  styleUrls: ['./selection-rectangle-buttons-manager.component.scss'],
  standalone: false,
})
export class SelectionRectangleButtonsManagerComponent {
  buttonsItems = signal<SelectionRectangleButtonItem[]>([]);
  selectedDrawing = input<Drawing>();
  getAiSchedulesSuccess = input<boolean>(false);
  noResultsFound = input<boolean>(false);
  aiScheduleTitle = input<string>('');

  @Output() onSubmit = new EventEmitter<{drawingSnapshotUrl: string}>();
  @Output() onCancel = new EventEmitter();

  constructor(
    private selectionRectangleService: SelectionRectangleService,
    private aiDesignationsFacade: AiDesignationsFacade
  ) {
    effect(() => {
      const selectedDrawing = this.selectedDrawing();

      if (selectedDrawing) {
        const rectanglesOnDrawing = this.selectionRectangleService.getSelectionRectanglesForDrawing(selectedDrawing.id);

        const newButtonsItems: SelectionRectangleButtonItem[] = [];

        rectanglesOnDrawing.forEach((r) => {
          newButtonsItems.push({
            selectionRectangle: r,
            aiScheduleSuccess: false,
            noResultsFound: false,
            aiScheduleTitle: '',
            drawingPngPath: this.selectedDrawing().pngPath,
          });
        });
        this.buttonsItems.set(newButtonsItems);
      }
    });

    effect(() => {
      const currentSelectionRectangle = this.selectionRectangleService.currentSelectionRectangle();
      if (currentSelectionRectangle) {
       this.updateItems(
          {
            selectionRectangle: currentSelectionRectangle,
            aiScheduleSuccess: false,
            noResultsFound: false,
            aiScheduleTitle: '',
            drawingPngPath: this.selectedDrawing()?.pngPath,
          });
      }
    });

    effect(() => {
      const getAiSchedulesSuccess = this.getAiSchedulesSuccess();
      const noResultsFound = this.noResultsFound();
      const scheduleTitle = this.aiScheduleTitle();

      this.updateItems({
        selectionRectangle: this.selectionRectangleService.currentSelectionRectangle()!,
        aiScheduleSuccess: getAiSchedulesSuccess,
        noResultsFound: noResultsFound,
        aiScheduleTitle: scheduleTitle,
        drawingPngPath: this.selectedDrawing()?.pngPath,
      });
    });
  }

  updateItems(itemToUpdate: SelectionRectangleButtonItem) {
     this.buttonsItems.update((items) => {
        return [
          ...items.filter((i) => i.selectionRectangle.id !== itemToUpdate.selectionRectangle.id),
          { ...itemToUpdate },
        ];
      });
  }

  onSelectionRectangleSubmit(event: {drawingSnapshotUrl: string}) {
    this.onSubmit.emit(event);
  }

  onSelectionRectangleCancel() {
    this.onCancel.emit();
  }
}

export interface SelectionRectangleButtonItem {
  selectionRectangle: SelectionRectangle;
  aiScheduleSuccess: boolean;
  noResultsFound: boolean;
  aiScheduleTitle: string;
  drawingPngPath: string;
}
