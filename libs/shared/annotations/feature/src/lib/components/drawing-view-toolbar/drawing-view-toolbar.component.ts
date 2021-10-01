import { Component, OnInit } from '@angular/core';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { ToolsService } from '../../../../../../../canvas/src/lib/services/tools.service';

@Component({
  selector: 'mep-drawing-view-toolbar',
  templateUrl: './drawing-view-toolbar.component.html',
  styleUrls: ['./drawing-view-toolbar.component.scss']
})
export class DrawingViewToolbarComponent implements OnInit {

  navigationTools: CanvasCommand[];
  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];

  constructor(toolsService: ToolsService) {
    this.navigationTools = toolsService.getNavigationTools();
    this.workspaceTools = toolsService.getWorkspaceTools();
    this.takeoffTools = toolsService.getTakeoffTools();
    this.nonTakeoffTools = toolsService.getNonTakeoffTools();
   }

  ngOnInit(): void {
  }

}
