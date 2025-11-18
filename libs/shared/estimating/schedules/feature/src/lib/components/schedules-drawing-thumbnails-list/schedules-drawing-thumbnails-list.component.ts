import { Component, effect, EventEmitter, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxListComponent, DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest } from 'rxjs';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SchedulesFacade } from '@hcworkspace/shared/estimating/schedules/data-access';
import { SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';

@Component({
  selector: 'mep-schedules-drawing-thumbnails-list',
  templateUrl: './schedules-drawing-thumbnails-list.component.html',
  styleUrls: ['./schedules-drawing-thumbnails-list.component.scss'],  
  imports: [DxListModule, CommonModule],
  providers: [],
  standalone: true
})
export class SchedulesDrawingThumbnailsListComponent {
  @Output() selectedDrawingChanged = new EventEmitter<Drawing | null>();
  @ViewChild(DxListComponent, { static: false }) listComponent: DxListComponent;

  selectedDrawings: Drawing[] = [];
  aiSchedules: AISchedule[] = null;
  drawingsDisabled: boolean = false;
  drawings: any[] = [];
    
  constructor(
    private drawingsFacade: DrawingsFacade,
    private schedulesFacade: SchedulesFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
  ) {
    effect(() => {
      const selectedDrawing = this.schedulesFacade.aiSelectedDrawing();
      const aiSchedules = this.schedulesFacade.aiSchedules();

      // Always keep all schedules for correct per-drawing counts
      this.aiSchedules = aiSchedules;

      // Only clear the selected drawings if not already empty and selectedDrawing is null
      if (!selectedDrawing) {
        this.selectedDrawings = [];
      }
    });

    effect(() => {
      const selectionRectangles = this.sharedGraphicalTakeoffApi.selectionRectangles();

      const allSuccess = Array.isArray(selectionRectangles) && selectionRectangles.length > 0 &&
        selectionRectangles.every((rect: any) => rect.status === SelectionRectangleStatus.Success);

      if (selectionRectangles.length > 0 && !allSuccess) {
        this.disableUnselectedDrawings();
      } else {
        this.enableAllDrawings();
      }
    });

    combineLatest([this.drawingsFacade.currentActiveDrawings$, this.schedulesFacade.aiSchedules$])
      .pipe(takeUntilDestroyed())
      .subscribe(([activeDrawings, aiSchedules]) => {
        const filteredResults = [...activeDrawings.filter((d) => d.isDigitalDrawing)].sort((a, b) => {
          // If both have numberText, compare by numberText
          if (a.numberText && b.numberText) {
            return a.numberText.localeCompare(b.numberText);
          }
          // If only a has numberText, a comes first
          if (a.numberText && !b.numberText) {
            return -1;
          }
          // If only b has numberText, b comes first
          if (!a.numberText && b.numberText) {
            return 1;
          }
          // If neither has numberText, compare by name and page number
          return 0;
        });

        const scrollTop = this.listComponent?.instance?.scrollTop();

        this.drawings = filteredResults.map((drawing) => {
          const aiSchedule = aiSchedules?.find((schedule) => schedule.drawingId === drawing.id);
          const aiSchedulesFiltered = aiSchedules.filter((s) => s.drawingId == drawing.id);
          return {
            ...drawing,
            // aiSchedule: aiSchedule ? aiSchedule : null,
            aiSchedule: aiSchedulesFiltered ? aiSchedulesFiltered : null,
            hasAiSchedule: !!aiSchedule,
            disabled: false,
          };
        });

        // Restore scroll position after change detection
        requestAnimationFrame(() => {
          if (scrollTop !== undefined && this.listComponent?.instance) {
            this.listComponent.instance.scrollTo(scrollTop);
          }
        });
      });
  }

  disableUnselectedDrawings() {
    if (this.drawingsDisabled) return;
    this.drawingsDisabled = true;
    const scrollTop = this.listComponent?.instance?.scrollTop();

    this.drawings = this.drawings.map((drawing) => {
      return {
        ...drawing,
        disabled: drawing.id !== this.schedulesFacade.aiSelectedDrawing()?.id,
      };
    });
    
    // Restore scroll position after change detection
    requestAnimationFrame(() => {
      if (scrollTop !== undefined && this.listComponent?.instance) {
        this.listComponent.instance.scrollTo(scrollTop);
      }
    });
  }

  enableAllDrawings() {
    if (!this.drawingsDisabled) return;
    this.drawingsDisabled = false;
    const scrollTop = this.listComponent?.instance?.scrollTop();

    this.drawings = this.drawings.map((drawing) => {
      return {
        ...drawing,
        disabled: false,
      };
    });

    // Restore scroll position after change detection
    requestAnimationFrame(() => {
      if (scrollTop !== undefined && this.listComponent?.instance) {
        this.listComponent.instance.scrollTo(scrollTop);
      }
    });
  }

  onDrawingSelected(e: any) {
    if (e.itemData.id !== this.schedulesFacade.aiSelectedDrawing()?.id) {
      const selectedDrawing = e.itemData as Drawing;
      this.selectedDrawingChanged.emit(selectedDrawing);
    }
  }

  getScheduleCountForDrawing(drawingId: string): number {
  return this.aiSchedules.filter(s => s.drawingId === drawingId).length;
}
}
