import { Injectable } from '@angular/core';
import { TakeoffFacade, ToolsService, EstimatesFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  incomingEvent: any;

  constructor(
    private toolsService: ToolsService,
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade) {
     // this.incomingEvent = this.socket.fromEvent<SocketEvent>('command').subscribe(event=>{
   //       this.processSocketEvent(event);
     //})
  }


  processSocketEvent(event){

  }

}
