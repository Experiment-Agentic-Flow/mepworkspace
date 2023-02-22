import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ToolbarBase, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-drawing-view-canvas-toolbar',
  templateUrl: './drawing-view-canvas-toolbar.component.html',
  styleUrls: ['./drawing-view-canvas-toolbar.component.scss'],
})
export class DrawingViewCanvasToolbarComponent extends ToolbarBase implements OnDestroy {
  enableDetachedWindowSelect$: Observable<Boolean>;

  @Input() disableScaledTools = false;
  @Output() toolSelected: EventEmitter<CanvasCommand> = new EventEmitter<CanvasCommand>();

  constructor(activeCanvasService: ActiveCanvasService, stateService: StateService, toolsService: ToolsService) {
    super(activeCanvasService, toolsService, true, stateService.featureSaveOverlays$);

    this.enableDetachedWindowSelect$ = stateService.enableDetachedWindowSelect$.pipe(takeUntil(this.unsubscribe$));
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }
}
