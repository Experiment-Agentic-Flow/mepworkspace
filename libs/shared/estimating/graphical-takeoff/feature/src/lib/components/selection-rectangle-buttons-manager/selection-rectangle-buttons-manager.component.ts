import { Component, effect, EventEmitter, input, Output, signal } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  selectionRectangleInProgress: SelectionRectangle = null;
  currentDrawingId = null;
  

  @Output() onSubmit = new EventEmitter<{drawingSnapshotUrl: string}>();
  @Output() onCancel = new EventEmitter();

  constructor(
    private selectionRectangleService: SelectionRectangleService,
  ) {
    effect(() => {
      const selectedDrawing = this.selectedDrawing();

      //only update if the drawing has changed
      if (selectedDrawing && this.currentDrawingId !== selectedDrawing.id) {
        this.currentDrawingId = selectedDrawing.id;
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
      const selectionRectangleInProgress = this.selectionRectangleService.currentSelectionRectangle();
      if (selectionRectangleInProgress) {
        this.selectionRectangleInProgress = {...selectionRectangleInProgress};
        this.updateItem(
          {
            selectionRectangle: this.selectionRectangleInProgress,
            aiScheduleSuccess: false,
            noResultsFound: false,
            aiScheduleTitle: '',
            drawingPngPath: this.selectedDrawing()?.pngPath,
          });
      }
    });

    effect(() => {
      const selectionRectangles = this.selectionRectangleService.selectionRectangles();
      console.log('Selection Rectangles Updated:', selectionRectangles);
     
    });

    effect(() => {
      const getAiSchedulesSuccess = this.getAiSchedulesSuccess();
      const noResultsFound = this.noResultsFound();
      const scheduleTitle = this.aiScheduleTitle();
      
      if (this.selectionRectangleInProgress) {
        this.updateItem({
          selectionRectangle: this.selectionRectangleInProgress,
          aiScheduleSuccess: getAiSchedulesSuccess,
          noResultsFound: noResultsFound,
          aiScheduleTitle: scheduleTitle,
          drawingPngPath: this.selectedDrawing()?.pngPath,
        });
      }
    });

    this.selectionRectangleService.cancelAllSelectionRectangles$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.clearAllButtons();
    });
  }

  updateItem(itemToUpdate: SelectionRectangleButtonItem) {
     this.buttonsItems.update((items) => {
        return [
          ...items.filter((i) => i.selectionRectangle.id !== itemToUpdate.selectionRectangle?.id),
          { ...itemToUpdate },
        ];
      });
  }

  onSelectionRectangleSubmit(event: {drawingSnapshotUrl: string}) {
    this.onSubmit.emit(event);
  }

  onSelectionRectangleCancel() {
    this.buttonsItems.update(items => items.filter((i) => i.selectionRectangle.id !== this.selectionRectangleInProgress?.id));
    this.selectionRectangleInProgress = null;
    this.onCancel.emit();
  }

  clearAllButtons() {
    this.buttonsItems.set([]);
  }
}

export interface SelectionRectangleButtonItem {
  selectionRectangle: SelectionRectangle;
  aiScheduleSuccess: boolean;
  noResultsFound: boolean;
  aiScheduleTitle: string;
  drawingPngPath: string;
}
