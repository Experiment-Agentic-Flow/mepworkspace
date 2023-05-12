import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { StateService } from '../../application-services/state.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';

@Component({
  selector: 'mep-detached-graphical-takeoff-toolbar',
  templateUrl: './detached-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./detached-graphical-takeoff-toolbar.component.scss'],
})
export class DetachedGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnDestroy {
  @Input() disableScaledTools = false;
  @Output() toolSelected: EventEmitter<CanvasCommand> = new EventEmitter<CanvasCommand>();

  constructor(activeCanvasService: ActiveCanvasService, stateService: StateService, toolsService: ToolsService) {
    super(activeCanvasService, toolsService, true, stateService.featureSaveOverlays$);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }
}
