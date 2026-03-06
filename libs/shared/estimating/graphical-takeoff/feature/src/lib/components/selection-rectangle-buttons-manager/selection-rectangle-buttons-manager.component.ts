import { Component, effect, EventEmitter, input, Output, signal, untracked } from '@angular/core';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SelectionRectangle, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Actions, ofType } from '@ngrx/effects';
import { getAiDesignationsSuccess } from '@hcworkspace/shared/estimating/schedules/data-access';
import { filter } from 'rxjs';
import { AISchedule } from '@hcworkspace/shared/estimating/schedules/model';

@Component({
  selector: 'mep-selection-rectangle-buttons-manager',
  templateUrl: './selection-rectangle-buttons-manager.component.html',
  styleUrls: ['./selection-rectangle-buttons-manager.component.scss'],
  standalone: false,
})
export class SelectionRectangleButtonsManagerComponent {
  buttonsItems = signal<
    Array<{
      selectionRectangle: SelectionRectangle;
      aiScheduleSuccess: boolean;
      noResultsFoundCounter: number;
      aiScheduleTitle: string;
      drawingPngPath: string;
      id: string;
    }>
  >([]);
  selectedDrawing = input<Drawing>();
  getAiSchedulesSuccess = input<boolean>(false);
  noResultsFound = input<boolean>(false);
  aiSchedules = input<AISchedule[]>([]);
  selectionRectangleInProgress: SelectionRectangle = null;
  currentDrawingId = null;
  // Persistent counter map to track noResultsFound events per rectangle ID
  private noResultsFoundCounters = new Map<string, number>();

  @Output() onSubmit = new EventEmitter<{ drawingSnapshotUrl: string }>();
  @Output() onCancel = new EventEmitter();

  constructor(
    private selectionRectangleService: SelectionRectangleService,
    private actions$: Actions
  ) {
    effect(() => {
      const selectedDrawing = this.selectedDrawing();

      //only update if the drawing has changed
      if (selectedDrawing && this.currentDrawingId !== selectedDrawing.id) {
        //reset the manager state before continuing
        this.resetManager();

        this.currentDrawingId = selectedDrawing.id;
        const rectanglesOnDrawing = this.selectionRectangleService.getSelectionRectanglesForDrawing(selectedDrawing.id);

        const newButtonsItems: Array<{
          selectionRectangle: SelectionRectangle;
          aiScheduleSuccess: boolean;
          noResultsFoundCounter: number;
          aiScheduleTitle: string;
          drawingPngPath: string;
          id: string;
        }> = [];
        rectanglesOnDrawing.forEach((r) => {
          // Use persistent counter or initialize based on status
          const counter =
            this.noResultsFoundCounters.get(r.id) || (r.status === SelectionRectangleStatus.NoResultsFound ? 1 : 0);
          newButtonsItems.push({
            selectionRectangle: r,
            aiScheduleSuccess: r.status === SelectionRectangleStatus.Success,
            noResultsFoundCounter: counter,
            aiScheduleTitle: r.text || '',
            drawingPngPath: this.selectedDrawing().pngPath,
            id: r.id,
          });
        });
        this.buttonsItems.set(newButtonsItems);
      }
    });

    effect(() => {
      const selectionRectangleInProgress = this.selectionRectangleService.currentSelectionRectangle();
      if (selectionRectangleInProgress) {
        this.selectionRectangleInProgress = { ...selectionRectangleInProgress };
        this.updateItem({
          selectionRectangle: this.selectionRectangleInProgress,
          aiScheduleSuccess: false,
          noResultsFoundCounter: 0,
          aiScheduleTitle: this.selectionRectangleInProgress.text || '',
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: this.selectionRectangleInProgress.id,
        });
      }
    });

    effect(() => {
      this.selectionRectangleService.selectionRectangles();
      const selectionRectangles = this.selectionRectangleService.getSelectionRectanglesForDrawing(
        this.selectedDrawing()?.id
      );

      //recreate buttons for current drawing using status from selection rectangles
      const newButtonsItems: Array<{
        selectionRectangle: SelectionRectangle;
        aiScheduleSuccess: boolean;
        noResultsFoundCounter: number;
        aiScheduleTitle: string;
        drawingPngPath: string;
        id: string;
      }> = [];
      selectionRectangles.forEach((r) => {
        // Use persistent counter or initialize based on status
        const counter =
          this.noResultsFoundCounters.get(r.id) || (r.status === SelectionRectangleStatus.NoResultsFound ? 1 : 0);
        newButtonsItems.push({
          selectionRectangle: r,
          aiScheduleSuccess: r.status === SelectionRectangleStatus.Success,
          noResultsFoundCounter: counter,
          aiScheduleTitle: r.text || '',
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: r.id,
        });
      });

      this.buttonsItems.set(newButtonsItems);
    });

    this.actions$
      .pipe(
        ofType(getAiDesignationsSuccess), //Todo: change this to a more generic action see tech debt https://jira.trimble.tools/browse/HON-35344
        filter(() => this.selectionRectangleInProgress !== null),
        takeUntilDestroyed()
      )
      .subscribe((action) => {
        const scheduleTitle = action.listName;

        this.updateItem({
          selectionRectangle: { ...this.selectionRectangleInProgress },
          aiScheduleSuccess: true,
          noResultsFoundCounter: 0,
          aiScheduleTitle: scheduleTitle,
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: this.selectionRectangleInProgress.id,
        });

        this.selectionRectangleService.updateSelectionRectangleStatus(
          SelectionRectangleStatus.Success,
          this.selectionRectangleInProgress.id,
          scheduleTitle,
          action.scheduleId //Todo: change this to item id see tech debt https://jira.trimble.tools/browse/HON-35344
        );
      });

    effect(() => {
      const noResultsFound = this.noResultsFound();

      if (noResultsFound && this.selectionRectangleInProgress) {
        // Increment counter in persistent map
        const currentCounter = this.noResultsFoundCounters.get(this.selectionRectangleInProgress.id) || 0;
        const newCounter = currentCounter + 1;
        this.noResultsFoundCounters.set(this.selectionRectangleInProgress.id, newCounter);

        this.updateItem({
          selectionRectangle: { ...this.selectionRectangleInProgress },
          aiScheduleSuccess: false,
          noResultsFoundCounter: newCounter,
          aiScheduleTitle: '',
          drawingPngPath: this.selectedDrawing()?.pngPath,
          id: this.selectionRectangleInProgress.id,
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

  resetManager() {
    this.clearAllButtons();
    this.selectionRectangleInProgress = null;
    this.noResultsFoundCounters.clear();
  }

  updateItem(itemToUpdate: {
    selectionRectangle: SelectionRectangle;
    aiScheduleSuccess: boolean;
    noResultsFoundCounter: number;
    aiScheduleTitle: string;
    drawingPngPath: string;
    id: string;
  }) {
    this.buttonsItems.update((items) => {
      return [
        ...items.filter((i) => i.selectionRectangle.id !== itemToUpdate.selectionRectangle?.id),
        { ...itemToUpdate },
      ];
    });
  }

  onSelectionRectangleSubmit(event: { drawingSnapshotUrl: string }) {
    this.onSubmit.emit(event);
  }

  onSelectionRectangleCancel(itemId: string) {
    this.buttonsItems.update((items) =>
      items.filter((i) => i.selectionRectangle.id !== this.selectionRectangleInProgress?.id)
    );
    this.selectionRectangleInProgress = null;
    this.onCancel.emit(itemId);
  }

  clearAllButtons() {
    this.buttonsItems.set([]);
  }
}
