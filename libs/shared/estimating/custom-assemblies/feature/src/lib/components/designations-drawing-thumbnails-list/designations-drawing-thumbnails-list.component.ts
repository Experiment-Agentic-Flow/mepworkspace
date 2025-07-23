import { Component, effect, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AiDesignationsFacade, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

@Component({
  selector: 'mep-designations-drawing-thumbnails-list',
  templateUrl: './designations-drawing-thumbnails-list.component.html',
  styleUrls: ['./designations-drawing-thumbnails-list.component.scss'],
  imports: [DxListModule, CommonModule],
  providers: [],
})
export class DesignationsDrawingThumbnailsListComponent implements OnInit {

  @Output() selectedDrawingChanged = new EventEmitter<Drawing | null>();

  selectedDrawings: Drawing[] = [];
  
  drawings: any[] = [];
  drawings$: Observable<any[]>;
  constructor(
    private drawingsFacade: DrawingsFacade,
    private aiDesignationsFacade: AiDesignationsFacade
  ) {
     effect(() => {
      const selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing();
     
      //clear the selected drawings on close
      if (!selectedDrawing) {
        this.selectedDrawings = [];
      }
    });
  }

  ngOnInit() {
    this.drawings$ = combineLatest([this.drawingsFacade.currentActiveDrawings$, this.aiDesignationsFacade.aiSchedules$]).pipe(
      map(([activeDrawings, aiSchedules]) => {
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

        return filteredResults.map((drawing) => {
          const aiSchedule = aiSchedules?.find((schedule) => schedule.drawingId === drawing.id);
          return {
            ...drawing,
            aiSchedule: aiSchedule ? aiSchedule : null,
            hasAiSchedule: !!aiSchedule,
          };
        });
      })
    );
  }

  onDrawingSelected(e: any) {
    const selectedDrawing = e.itemData as Drawing;
    this.selectedDrawingChanged.emit(selectedDrawing);
  }
}


