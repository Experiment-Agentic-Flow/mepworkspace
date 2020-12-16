import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService } from '../../application-services/state.service';
import { combineLatest, Observable } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { SettingsService, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import * as _ from 'lodash';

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
  activeUserSettings = null;
  activeAnnotations = null;

  tools: Array<CanvasCommand>;
  currentRotation = 0;
  auditTrail$ = this.takeoffFacade.auditTrail$;
  allTakeoffs$ = this.takeoffFacade.allTakeoff$;
  runActive$ = this.takeoffFacade.runActive$;
  
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;

  isBottomPanelOpen = true;
  activeBottomPanel: string;
  tabs = [{
    name: "tab1", 
    selected: true
  }];

  drawings$: Observable<any[]>;
  appSettings = null;
  styles = null;

  constructor(private toolsService: ToolsService,
              private takeoffFacade: TakeoffFacade,
              private drawingsFacade: DrawingsFacade,
              private stateService: StateService
  ){

    this.scales$ = drawingsFacade.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);


    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe(estId => {
      this.drawingsFacade.loadAll(estId);
    });
  }

  ngOnInit(){
    this.onTakeOffToolbarSearch();
    this.streamSelectedDrawing();
    
    // Drawing select populate
    this.drawings$ = combineLatest([this.drawingsFacade.selectedDrawing$, this.drawingsFacade.allDrawings$]).pipe(
      map(([selectedDrawing, allDrawings]) => {
        if (allDrawings && allDrawings.length > 0) {
          allDrawings = allDrawings.sort((a, b) => a.order > b.order ? 1 : a.order < b.order ? -1 : 0);
          if (!selectedDrawing) { this.drawingsFacade.selectDrawing(allDrawings[0].id); }
        }
        else { allDrawings = []; }

        return allDrawings;
      }));

      // Maybe move this later? In old takeoff.component.ts this is in it's own little wrapper function
      // This is required (!!) by the canvas library in order to load the drawing
      this.takeoffFacade.canvasMetrics$.pipe(takeWhile(() => this.alive)).subscribe(data => {
        this.activeAnnotations = _.cloneDeep(data);
      });
  }


  //drawing select related 

  // NOTE: This will need some more logic, take a look at old takeoff.component.ts function of the same name.
  private streamSelectedDrawing() {
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(selectedDrawing => {
        
        if(selectedDrawing){
          // These two lines are required (!!) by the canvas library in order to correctly load the drawing
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
          
          this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        }
    });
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

  ngOnDestroy(): void {
    this.alive = false;
  }

}
