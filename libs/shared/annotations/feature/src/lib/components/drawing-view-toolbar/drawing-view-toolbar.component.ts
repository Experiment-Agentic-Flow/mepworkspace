import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { scopeName } from '../../transloco.scope';
@Component({
  selector: 'mep-drawing-view-toolbar',
  templateUrl: './drawing-view-toolbar.component.html',
  styleUrls: ['./drawing-view-toolbar.component.scss']
})
export class DrawingViewToolbarComponent {

  @Input() canRotate;
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;
  
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();

  navigationTools: CanvasCommand[];
  filterActive = false
  featureFlagData$ = this.stateService.featureFlagData$;

  constructor(
    toolsService: ToolsService,   
    private translocoService: TranslocoService,
    private stateService: StateService ) {
    this.navigationTools = toolsService.getNavigationTools();

    
        console.log(this.translocoService.translate(`${scopeName}.sidePanel.annotationFilters`));
      
   }
 
  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }

  onFilterSelected(){
    this.filterActive = !this.filterActive;
    this.filterSelected.emit(this.filterActive);
  }
}
