import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-view-toolbar',
  templateUrl: './drawing-view-toolbar.component.html',
  styleUrls: ['./drawing-view-toolbar.component.scss']
})
export class DrawingViewToolbarComponent implements OnInit {

  @Input() canRotate;
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;
  @Input() isInDrawingCompareMode = false;
  @Input() detachedMode = false;
  @Input() keybindings;  
  
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() viewsSelected: EventEmitter<any> = new EventEmitter<any>();

  navigationTools: CanvasCommand[];
  filterActive = false;
  viewsActive = false;
  featureFlagData$ = this.stateService.featureFlagData$;

  constructor(
    toolsService: ToolsService,   
    private stateService: StateService ) {
      this.navigationTools = toolsService.getNavigationTools();
      console.log(this.navigationTools, "navigationTools")
   }
 
  ngOnInit() {
    if(this.detachedMode){
      const tools = ['canvasToolPan', 'canvasToolZoomIn', 'canvasToolZoomOut', 'canvasToolZoomActualSize', 'canvasToolFitToWindow']
      this.navigationTools = this.navigationTools.filter(el => tools.includes(el?.id));
    }
  
    if (this.isInDrawingCompareMode) {
      const tools = ['canvasToolPan', 'canvasToolZoomIn', 'canvasToolZoomOut']
      this.navigationTools = this.navigationTools.filter(el => tools.includes(el?.id));
    }
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }

  deselectFiltersAndViews(){
    this.viewsActive = false;
    this.filterActive = false;
  }

  onFilterSelected(){
    this.viewsActive = false;
    this.filterActive = !this.filterActive;
    this.filterSelected.emit(this.filterActive);
  }

  onViewsSelected(){
    this.filterActive = false;
    this.viewsActive = !this.viewsActive;
    this.viewsSelected.emit(this.viewsActive);
  }
}
