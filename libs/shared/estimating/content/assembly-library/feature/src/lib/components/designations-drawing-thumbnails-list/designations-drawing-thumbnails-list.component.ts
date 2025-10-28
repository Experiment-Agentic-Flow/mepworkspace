import { Component, effect, EventEmitter, Output, Signal } from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeatureFlags } from '../../../../../custom-assemblies-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-designations-drawing-thumbnails-list',
  templateUrl: './designations-drawing-thumbnails-list.component.html',
  styleUrls: ['./designations-drawing-thumbnails-list.component.scss'],
  imports: [DxListModule, CommonModule],
  providers: [],
})
export class DesignationsDrawingThumbnailsListComponent {
  @Output() selectedDrawingChanged = new EventEmitter<Drawing | null>();

   readonly designationsAutoCreateMultiRectEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_Designations_AutoCreate_MR
  );

  selectedDrawings: Drawing[] = [];

  drawings: any[] = [];
  constructor(
    private drawingsFacade: DrawingsFacade,
    private aiDesignationsFacade: AiDesignationsFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    effect(() => {
      const selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing();

      //clear the selected drawings on close
      if (!selectedDrawing) {
        this.selectedDrawings = [];
      }
    });

    effect(() => {
      const selectionRectangleInProgress = this.sharedGraphicalTakeoffApi.selectionRectangleInProgress();
      const selectionRectangles = this.sharedGraphicalTakeoffApi.selectionRectangles();

      //Rectangle selection in progress
      if (this.designationsAutoCreateMultiRectEnabled() === true) {
        if (selectionRectangleInProgress) {
          this.disableUnselectedDrawings();
        } else if (selectionRectangles.length === 0) {
          this.enableAllDrawings();
        }
      }
    });

    combineLatest([this.drawingsFacade.currentActiveDrawings$, this.aiDesignationsFacade.aiSchedules$])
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

        this.drawings = filteredResults.map((drawing) => {
          const aiSchedule = aiSchedules?.find((schedule) => schedule.drawingId === drawing.id);
          return {
            ...drawing,
            aiSchedule: aiSchedule ? aiSchedule : null,
            hasAiSchedule: !!aiSchedule,
            disabled: false,
          };
        });
      });
  }

  disableUnselectedDrawings() {
    this.drawings = this.drawings.map((drawing) => {
      return {
        ...drawing,
        disabled: drawing.id !== this.aiDesignationsFacade.aiSelectedDrawing()?.id,
      };
    });
  }

  enableAllDrawings() {
    this.drawings = this.drawings.map((drawing) => {
      return {
        ...drawing,
        disabled: false,
      };
    });
  }

  onDrawingSelected(e: any) {
    if (e.itemData.id !== this.aiDesignationsFacade.aiSelectedDrawing()?.id) {
      const selectedDrawing = e.itemData as Drawing;
      this.selectedDrawingChanged.emit(selectedDrawing);
    }
  }
}
