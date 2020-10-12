import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access'
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  incomingEvent: any;

  constructor(
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade) {
  }


  processSocketEvent(event){

  }

}
