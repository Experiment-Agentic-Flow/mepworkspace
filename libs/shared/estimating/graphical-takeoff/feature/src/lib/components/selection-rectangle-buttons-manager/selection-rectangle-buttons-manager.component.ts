import { Component, effect, EventEmitter, input, Output, signal } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectionRectangleButtonItem } from '../../models/selection-rectangle-button-item';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Actions, ofType } from '@ngrx/effects';
import { getAiDesignationsSuccess } from '@hcworkspace/shared/estimating/schedules/data-access';
import { filter } from 'rxjs';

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
  aiSchedules = input<AISchedule[]>([]);
  currentSchedule = input<AISchedule>(null);
  selectionRectangleInProgress: SelectionRectangle = null;
  currentDrawingId = null;
  

  @Output() onSubmit = new EventEmitter<{drawingSnapshotUrl: string}>();
  @Output() onCancel = new EventEmitter();

  constructor(
    private selectionRectangleService: SelectionRectangleService,
    private actions$: Actions,
  ) {
    effect(() => {
      const selectedDrawing = this.selectedDrawing();

      //only update if the drawing has changed
      if (selectedDrawing && this.currentDrawingId !== selectedDrawing.id) {
        //reset the manager state before continuing
        this.resetManager();

        this.currentDrawingId = selectedDrawing.id;
        const rectanglesOnDrawing = this.selectionRectangleService.getSelectionRectanglesForDrawing(selectedDrawing.id);

        const newButtonsItems: SelectionRectangleButtonItem[] = [];
        rectanglesOnDrawing.forEach((r) => {
          newButtonsItems.push({
            selectionRectangle: r,
            aiScheduleSuccess: r.status === SelectionRectangleStatus.Success,
            noResultsFound: r.status === SelectionRectangleStatus.NoResultsFound,
            aiScheduleTitle: r.text || '',
            drawingPngPath: this.selectedDrawing().pngPath,
            id: r.id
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
            aiScheduleTitle: this.selectionRectangleInProgress.text || '',
            drawingPngPath: this.selectedDrawing()?.pngPath,
            id: this.selectionRectangleInProgress.id
          });
      }
    });

    effect(() => {
     this.selectionRectangleService.selectionRectangles();
      const selectionRectangles = this.selectionRectangleService.getSelectionRectanglesForDrawing(this.selectedDrawing()?.id);
      
      //recreate buttons for current drawing using status from selection rectangles
      const newButtonsItems: SelectionRectangleButtonItem[] = [];
      selectionRectangles.forEach((r) => {
        newButtonsItems.push({
          selectionRectangle: r,
          aiScheduleSuccess: r.status === SelectionRectangleStatus.Success,
          noResultsFound: r.status === SelectionRectangleStatus.NoResultsFound,
          aiScheduleTitle: r.text || '',
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: r.id
        });
      });
     
      this.buttonsItems.set(newButtonsItems);

    });

    // Listen for the getAiDesignationsSuccess action which fires AFTER uniqueness checking
    this.actions$.pipe(
      ofType(getAiDesignationsSuccess),
      filter(() => this.selectionRectangleInProgress !== null),
      takeUntilDestroyed()
    ).subscribe((action) => {
      const schedule = this.currentSchedule();
      const scheduleTitle = action.listName; // This is the unique name after checkListExistsComplete
      const scheduleId = schedule?.id;

      this.updateItem({
        selectionRectangle: {...this.selectionRectangleInProgress},
        aiScheduleSuccess: true,
        noResultsFound: false,
        aiScheduleTitle: scheduleTitle,
        drawingPngPath: this.selectedDrawing()?.pngPath,
        id: this.selectionRectangleInProgress.id
      });

      this.selectionRectangleService.updateSelectionRectangleStatus(
        SelectionRectangleStatus.Success,
        this.selectionRectangleInProgress.id,
        scheduleTitle,
        scheduleId
      );
    });

    // Handle no results found separately
    effect(() => {
      const noResultsFound = this.noResultsFound();
      
      if (noResultsFound && this.selectionRectangleInProgress) {
        this.updateItem({
          selectionRectangle: {...this.selectionRectangleInProgress},
          aiScheduleSuccess: false,
          noResultsFound: true,
          aiScheduleTitle: '',
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: this.selectionRectangleInProgress.id
        });

        this.selectionRectangleService.updateSelectionRectangleStatus(
          SelectionRectangleStatus.NoResultsFound,
          this.selectionRectangleInProgress.id
        );
      }
    });

    this.selectionRectangleService.cancelAllSelectionRectangles$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.clearAllButtons();
    });
  }

  resetManager(){
    this.clearAllButtons();
    this.selectionRectangleInProgress = null;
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


