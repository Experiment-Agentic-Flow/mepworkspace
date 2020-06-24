import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { TakeoffFacade } from '@hcworkspace/takeoff';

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
