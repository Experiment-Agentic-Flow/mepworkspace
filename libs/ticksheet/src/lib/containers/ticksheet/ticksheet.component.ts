import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuditTrailRecord, TakeoffFacade, EstimatesFacade, TakeoffViewModel, CanvasCommand } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { takeWhile, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-ticksheet',
  templateUrl: './ticksheet.component.html',
  styleUrls: ['./ticksheet.component.css']
})
export class TicksheetComponent implements OnInit, OnDestroy {

  activeAuditTrail: AuditTrailRecord[] = null;
  activeDrawing = null;
  activeEstimate = null;
  alive = true;
  drawingSub: any;
  takeoffSub: any;
  takeoffSubTest: any;

  constructor(
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade) {}

  ngOnInit() {

    this.activeEstimate = this.estimatesFacade.selectedEstimates$
    this.drawingSub = this.drawingsFacade.selectedDrawing$.subscribe(
       selectedDrawing => {
         if(selectedDrawing){
          this.activeDrawing = selectedDrawing;
          this.takeoffFacade.drawingSelected();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        }
        else {
          this.takeoffFacade.drawingSelected();
        }
      }
     );

     this.takeoffSub = this.takeoffFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.takeoffFacade.allTakeoff$))
     .subscribe(([isLoaded, allTakeoffData]) => {
       if (isLoaded) {
         this.activeAuditTrail = null;
         this.activeAuditTrail = this.combineAuditTrail(allTakeoffData);

       }
     });

     this.takeoffSubTest = this.takeoffFacade.allTakeoff$.pipe(takeWhile(()=> this.alive ))
     .subscribe((allTakeoff) =>{
       if(allTakeoff && allTakeoff.length >0){
       // this.activeAnnotations = null;
        this.activeAuditTrail = null;
       // this.activeAnnotations = this.combineTakeoff(allTakeoff);
        this.activeAuditTrail = this.combineAuditTrail(allTakeoff);
       }
        //console.log(allTakeoff);
     });

  }


  combineAuditTrail(allTakeoffData: TakeoffViewModel[]){
    let combinedAuditTrail: AuditTrailRecord[] = [];
    combinedAuditTrail = [];
    for(const obj of allTakeoffData){
      if(obj.secondaryPayload && obj.secondaryPayload.id){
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


  this.takeoffFacade.saveTakeoff(objectToSave, null);
}

onDrawingSelected(event: any) {
  this.takeoffFacade.drawingSelected();
  this.activeAuditTrail = null;
  this.takeoffFacade.loadAll(event.id);
  this.activeDrawing = event;
}

onTicksheetEvent(command: CanvasCommand) {
  this.takeoffFacade.addCanvasCommand(command);
  // need to do something different to set command, set something in localstorage

  //this.setActiveCommand(event.command, event.message);
}

ngOnDestroy() {
  this.drawingSub.unsubscribe();
  this.takeoffSub.unsubscribe();
  this.takeoffSubTest.unsubscribe();
  this.alive = false;
}

}
