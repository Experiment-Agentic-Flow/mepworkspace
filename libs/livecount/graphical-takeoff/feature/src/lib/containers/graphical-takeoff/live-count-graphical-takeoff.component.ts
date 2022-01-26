import { Component, OnInit } from '@angular/core';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './live-count-graphical-takeoff.component.html',
  styleUrls: ['./live-count-graphical-takeoff.component.scss']
})
export class LiveCountGraphicalTakeoffComponent implements OnInit {

  constructor(stateService: StateService) {
    stateService.cancelCurrentTakeoff();
   }

  ngOnInit(): void {
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK, objects }) {
    switch (e.name) {
      case CANVAS_CALLBACK.endRunCallBack:
        console.log("Saving fake linked annotations: ");
        console.log(e.objects);
        break;
      // TODO: Implement cancelRun in LiveCount graphical takeoff  
      // case CANVAS_CALLBACK.cancelRunCallBack:
      //   this.cancelRun();
      //   break;
    }
  }
}
