import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { PreviousDrawingsGridConfig } from './configuration/previous-drawings-grid.config';

@Component({
  selector: 'mep-previous-drawings',
  templateUrl: './previous-drawings.component.html',
  styleUrls: ['./previous-drawings.component.scss'],
})
export class PreviousDrawingsComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  private previousDrawings: Drawing[];

  @Input() key: string;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private previousDrawingsGridConfig: PreviousDrawingsGridConfig,
  ) {
  }

  ngOnInit(): void {
    this.drawings$ = combineLatest([
      this.drawingsFacade.currentActiveAndInactiveDrawings$,
      this.drawingsFacade.convertingDrawings$,
    ]).pipe(
      map(([all, converting]) => [
        ...all.filter((d) => d.isDigitalDrawing),
        ...(converting as Drawing[]),
      ])
    );

    this.drawings$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawings) => {
      this.previousDrawings = drawings.filter((d) => d.activeVersionId === this.key);
      this.configureGridOptions();
    });
  }

  private configureGridOptions() {
    this.gridOptions = {...this.previousDrawingsGridConfig.getGridOptions()};
    this.gridOptions.dataSource = this.previousDrawings;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.showBorders = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
