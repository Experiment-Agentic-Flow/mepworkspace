import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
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
