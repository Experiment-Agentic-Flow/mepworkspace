import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { GraphicalTakeoffStateServiceInterface } from '../../application-services/state.service';
import { SettingsService } from '@hcworkspace/hcui/takeoff/data-access';
@Component({
  selector: 'mep-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
  alive = true;
  activeCommand: CanvasCommand = null;
  activeDrawing = null;
  activeScale = null;
  calculatedScale = null;
  isScaleSet = false;
  tools: Array<CanvasCommand>;
  currentRotation = 0;

  auditTrail$ = this.graphicalTakeoffStateService.auditTrail$;
  allTakeoffs$ = this.graphicalTakeoffStateService.allTakeoffs$;
  runActive$ = this.graphicalTakeoffStateService.runActive$;
  scales$ = this.graphicalTakeoffStateService.allScales$;

  defaultTakeoffToolbarActiveItem = '';
  isBottomPanelOpen = false;
  activeBottomPanel: string;

  constructor(private settingsService: SettingsService,
              private toolsService: ToolsService,
              private graphicalTakeoffStateService: GraphicalTakeoffStateServiceInterface){

    this.tools = this.toolsService.getCanvasTools('pro', false);
  }


  ngOnInit(){
    if (this.isScaleSet) {
      this.onTakeOffToolbarSearch();
      this.isBottomPanelOpen = true;
      this.defaultTakeoffToolbarActiveItem = 'search';
    }
  }

  onScaleChanged(event){
    if (event.value !== '') {
      this.graphicalTakeoffStateService.selectDrawingScale(event.value);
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
      this.graphicalTakeoffStateService.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand){
    this.setActiveCommand(command, null);
  }

  onRotationChangedEvent(event){
    this.currentRotation = this.activeDrawing.rotation;
  }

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
