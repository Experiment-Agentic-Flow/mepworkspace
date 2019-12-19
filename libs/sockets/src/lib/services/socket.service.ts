import { Injectable, Inject } from '@angular/core';
import { TakeoffFacade, EstimatesFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';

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
