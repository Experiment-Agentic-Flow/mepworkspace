import { Injectable, Inject } from '@angular/core';
import { TakeoffFacade, ToolsService, EstimatesFacade } from '@hcworkspace/persist';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { Wss, IWss } from '../interfaces/Iwss';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  incomingEvent: any;

  constructor(
    @Inject(Wss) private wss: IWss,
    private toolsService: ToolsService,
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade) {
  }


  processSocketEvent(event){

  }

}
