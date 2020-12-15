import { Component, OnInit, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade, Scale } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { SettingsService, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {
  @ViewChild('takeofftoolbar') toolbar: TakeoffToolbarComponent;
  activeBottomPanel: string;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;
  activeDrawing = null;
  activeScale = null;
  alive = true;
  allTakeoffs$ = this.takeoffFacade.allTakeoff$;
  auditTrail$ = this.takeoffFacade.auditTrail$;

  calculatedScale = null;
  currentRotation = 0;
  defaultTakeoffToolbarActiveItem = '';
  editActiveScale = false;
  editRotation = false;
  isBottomPanelOpen = false;
  isScaleSet = false;
  runActive$ = this.takeoffFacade.runActive$;
  scales$: Observable<Scale[]>;
  scaleChangedReload = false;
  tools: Array<CanvasCommand>;


  showScaleInstructions$ = (enableOST) => combineLatest([
    this.drawingsFacade.isDigitalDrawing$,
    this.drawingsFacade.activeDrawingScale$,
    this.takeoffFacade.isTicksheetCollapsed$
  ]).pipe(
    switchMap(([isDigitalDrawing, activeDrawingScale, isTicksheetCollapsed]) => {
      return of(isDigitalDrawing && !activeDrawingScale && (enableOST && !isTicksheetCollapsed));
    })
  );

  constructor(private settingsService: SettingsService,
              private toolsService: ToolsService,
              private takeoffFacade: TakeoffFacade,
              private drawingsFacade: DrawingsFacade
  ){
    this.scales$ = drawingsFacade.allScales$;
    this.tools = this.toolsService.getCanvasTools('pro', false);

    this.showScaleInstructions$(true).pipe(takeWhile(_ => this.alive)).subscribe(showScaleInstructions => {
      this.isScaleSet = !showScaleInstructions;
    });
  }

  ngOnInit() {
    if (this.isScaleSet) {
      this.onTakeOffToolbarSearch();
      this.defaultTakeoffToolbarActiveItem = 'search';
    }

    this.streamSelectedDrawing();
  }

  //Canvas related
  public streamSelectedDrawing() {
    this.drawingsFacade.selectedDrawing$.pipe(takeWhile(() => this.alive)).subscribe(selectedDrawing => {
      if (selectedDrawing) {
        if (this.calculatedScale) {
          this.calculatedScale = null;
          //this.onCancelCalibrateScaleEvent();
        }

        this.editActiveScale = false;

        if (!this.activeDrawing) {
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
        }
        else if (this.activeDrawing.id !== selectedDrawing.id) {
          //if the same drawing is reloaded dont reload annotations, only affects scale change, need a better way to orchestrate these
          this.takeoffFacade.unloadTakeoff();
          this.takeoffFacade.loadAll(selectedDrawing.id);
          this.editRotation = false;
        }

        this.activeDrawing = selectedDrawing; //triggers canvas load of drawing
        this.activeCommandId = null;
        //this.clearNotificationMessage();
      } else {
        this.takeoffFacade.unloadTakeoff();
        //this.displayNotificationMessage('Select a drawing from the list to the left.');
      }
    });
  }
  //-------------------------------------------------------------

  //canvas toolbar related
  onScaleChanged(selectedScale){
    if (selectedScale) {
      this.drawingsFacade.selectDrawingScale(selectedScale)
      this.drawingsFacade.editDrawingScale(this.activeDrawing?.id, selectedScale.id, this.activeDrawing?.scaleId);
      this.takeoffFacade.unloadTakeoff();
      this.takeoffFacade.changeScale(this.activeDrawing?.id, selectedScale); //change scale on the backend
      this.editActiveScale = false;
      this.scaleChangedReload = true;
    }
  }

  setActiveCommand(command: CanvasCommand){
    if (!command) {
      return;
    }


    if (command.executeImmediately) {
      this.activeCommand = command;
    } else {
      this.takeoffFacade.addCanvasCommand(command);
    }
  }

  onToolSelected(command: CanvasCommand){
    this.setActiveCommand(command);
  }

  onRotationChangedEvent(event){
    this.currentRotation = this.activeDrawing.rotation;
  }
  //-------------------------------------------------------------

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
