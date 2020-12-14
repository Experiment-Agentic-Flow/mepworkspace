import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { SettingsService, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {
  alive = true;
  activeCommand: CanvasCommand = null;
  activeDrawing = null;
  activeScale = null;
  calculatedScale = null;
  scales$: Observable<Scale[]>;

  tools: Array<CanvasCommand>;
  currentRotation = 0;
  auditTrail$ = this.takeoffFacade.auditTrail$;
  allTakeoffs$ = this.takeoffFacade.allTakeoff$;
  runActive$ = this.takeoffFacade.runActive$;

  constructor(private settingsService: SettingsService,
              private toolsService: ToolsService,
              private takeoffFacade: TakeoffFacade,
              private drawingsFacade: DrawingsFacade
  ){

    this.scales$ = drawingsFacade.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);
  }

  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isBottomPanelOpen = true;
  activeBottomPanel: string;

  ngOnInit(){
    this.onTakeOffToolbarSearch();
  }

  //canvas toolbar related
  onScaleChanged(event){
    if (event.value !== '') {
      this.drawingsFacade.selectDrawingScale(event.value);
    }
  }

  setActiveCommand(command: CanvasCommand, message){
    if (!command) {
      return;
    }
    if (message) command.instructions = message;
    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.takeoffFacade.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand){
    this.setActiveCommand(command, null);
  }

  onRotationChangedEvent(event){
    this.currentRotation = this.activeDrawing.rotation;
  }
  //---------------------------------------------------------

  //Takeoff toolbar related
  onTakeOffToolbarSearch(){
    this.setActiveBottomPanel('search');
  }

  onTakeOffToolbarAddCustomItem(){
    this.setActiveBottomPanel('addCustomItem');
  }

  onTakeOffToolbarAuditTrail(){
    this.setActiveBottomPanel('auditTrail');
  }

  setActiveBottomPanel(panel: string){
    if (!this.isBottomPanelOpen) {
      this.isBottomPanelOpen = true;
      this.activeBottomPanel = panel;
      return;
    }

    if (this.activeBottomPanel === panel) {
      this.isBottomPanelOpen = false;
      this.activeBottomPanel = null;
      return;
    }

    this.isBottomPanelOpen = true;
    this.activeBottomPanel = panel;
  }

  closeActiveBottomPanel(){
    this.isBottomPanelOpen = false;
    this.toolbar.resetActiveElement();
  }

}
