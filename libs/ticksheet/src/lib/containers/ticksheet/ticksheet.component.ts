import { Component, OnInit, OnDestroy, Inject, LOCALE_ID } from '@angular/core';
import { AuditTrailRecord, TakeoffFacade, EstimatesFacade, TakeoffViewModel } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { getLocaleCurrencySymbol } from '@angular/common';
import { Router } from '@angular/router';
import { ContentDataService } from '@hcworkspace/content-data';
// import { Observable, BehaviorSubject, combineLatest, of } from 'rxjs';

@Component({
  selector: 'mep-ticksheet',
  templateUrl: './ticksheet.component.html',
  styleUrls: ['./ticksheet.component.css']
})
export class TicksheetComponent implements OnInit, OnDestroy {

  activeAuditTrail: AuditTrailRecord[] = null;

  activeDrawing= null;
  activeDrawing$ = this.drawingsFacade.selectedDrawing$;

  activeEstimate = null;
  activeCommand = null;
  alive = true;
  drawingSub: any;
  takeoffSub: any;
  takeoffSubTest: any;
  currencyCode: string;

  showTakeoffInstructions$ = this.contentDataService.showTakeoffInstructions$();
  showScaleInstructions$ = this.contentDataService.showScaleInstructions$(false);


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

    this.drawingSub = this.drawingsFacade.selectedDrawing$.subscribe(
      selectedDrawing => {
        if (selectedDrawing) {
          // this.activeDrawing = selectedDrawing;
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        }
        else {
          this.takeoffFacade.unloadTakeoff();
        }
      }
    );

    this.takeoffSub = this.takeoffFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.takeoffFacade.allTakeoff$))
    .subscribe(([isLoaded, allTakeoffData]) => {
      if (isLoaded) {
        this.activeAuditTrail = this.combineAuditTrail(allTakeoffData);

      }
    });

  this.takeoffSubTest = this.takeoffFacade.allTakeoff$.pipe(takeWhile(() => this.alive))
    .subscribe((allTakeoff) => {
      if (allTakeoff && allTakeoff.length > 0) {
        this.activeAuditTrail = this.combineAuditTrail(allTakeoff);
      }
    });
  }


  combineAuditTrail(allTakeoffData: TakeoffViewModel[]) {
    let combinedAuditTrail: AuditTrailRecord[] = [];
    combinedAuditTrail = [];
    for (const obj of allTakeoffData) {
      if (obj.secondaryPayload && obj.secondaryPayload.id) {
        combinedAuditTrail.push(obj.secondaryPayload);
      }
    }
    return combinedAuditTrail;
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
    this.takeoffFacade.saveTakeoff(objectToSave, null);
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
    this.drawingSub.unsubscribe();
    this.takeoffSub.unsubscribe();
    this.takeoffSubTest.unsubscribe();
    this.alive = false;
  }

}
