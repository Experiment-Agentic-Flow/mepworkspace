import { Component, OnInit, OnDestroy, Inject, LOCALE_ID } from '@angular/core';
import { AuditTrailRecord, TakeoffFacade, EstimatesFacade, TakeoffViewModel } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile } from 'rxjs/operators';
import { getLocaleCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { watch } from 'rxjs-watcher';
import { ContentDataService } from '@hcworkspace/content-data';

@Component({
  selector: 'mep-ticksheet',
  templateUrl: './ticksheet.component.html',
  styleUrls: ['./ticksheet.component.css']
})

//devnote: this component is in play only when the canvas is not present
export class TicksheetComponent implements OnInit, OnDestroy {

  activeAuditTrail: AuditTrailRecord[] = null;

  activeDrawing = null;
  activeDrawing$ = this.drawingsFacade.selectedDrawing$;

  activeEstimate = null;
  activeCommand = null;
  alive = true;
  currencyCode: string;

  showTakeoffInstructions$ = this.contentDataService.showTakeoffInstructions$();
  showScaleInstructions$ = this.contentDataService.showScaleInstructions$(false);
  sortDate = new Date(1970, 0, 1, 0, 0, 0, 0);

  constructor(
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private router: Router,
    private contentDataService: ContentDataService,
    @Inject(LOCALE_ID) public locale: string) { }

  ngOnInit() {
    this.currencyCode = getLocaleCurrencySymbol(this.locale);
    this.activeEstimate = this.estimatesFacade.selectedEstimates$;
    this.activeCommand = this.takeoffFacade.activeCommand$;

    this.streamDrawingSelected();
    this.streamAuditTrail();
  }


  private streamDrawingSelected() {
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(selectedDrawing => {
      if (selectedDrawing) {
        this.activeDrawing = selectedDrawing;
        this.takeoffFacade.unloadTakeoff();
        this.takeoffFacade.loadAll(selectedDrawing.id);
      }
      else {
        this.takeoffFacade.unloadTakeoff();
      }
    });
  }

  //devnote: this is the ticksheet grid datasource
  private streamAuditTrail() {
    this.takeoffFacade.auditTrail$.pipe(watch('ticksheetSmartContainerAuditTrail', 5000), takeWhile(() => this.alive))
      .subscribe(data => {
        this.activeAuditTrail = _.cloneDeep(data);
      });
  }

  onTicksheetDataEvent(event: any) {

    const objectToSave: TakeoffViewModel = {
      groupId: this.activeDrawing.id,
      itemId: event.id,
      auditType: 'composite',
      primaryPayload: null,
      secondaryPayload: event
    };

    objectToSave.secondaryPayload.drawingName = this.activeDrawing.name;
    if (event.sortOrder !== this.sortDate) {
      if (event.quantity !== 0 || event.userQuantityEdit) {
        this.takeoffFacade.saveTakeoff(objectToSave, null);
      }
    }

    if (this.compareDate(event.sortOrder, this.sortDate) !== 0)
      if (event.quantity !== 0 || event.userQuantityEdit) {
        this.takeoffFacade.saveTakeoff(objectToSave, null);
      }
  }

  compareDate(date1: Date, date2: Date) {
    // With Date object we can compare dates them using the >, <, <= or >=.
    // The ==, !=, ===, and !== operators require to use date.getTime(),
    // so we need to create a new instance of Date with 'new Date()'
    let d1 = new Date(date1); let d2 = new Date(date2);

    // Check if the dates are equal
    let same = d1.getTime() === d2.getTime();
    if (same) return 0;

    // Check if the first is greater than second
    if (d1 > d2) return 1;

    // Check if the first is less than second
    if (d1 < d2) return -1;
  }
  // onDrawingSelected(event: any) {
  //   this.takeoffFacade.unloadTakeoff();
  //   this.activeAuditTrail = null;
  //   this.takeoffFacade.loadAll(event.id);
  //   this.activeDrawing = event;
  // }

  onTicksheetEvent(event: any) {
    this.takeoffFacade.addCanvasCommand(event.command);
  }

  navigateSummary() {
    this.router.navigate(['summary']);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
