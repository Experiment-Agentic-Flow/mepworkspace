import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-view-canvas-toolbar',
  templateUrl: './drawing-view-canvas-toolbar.component.html',
  styleUrls: ['./drawing-view-canvas-toolbar.component.scss'],
})
export class DrawingViewCanvasToolbarComponent implements OnDestroy {
  enableDetachedWindowSelect$: Observable<Boolean>;
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];
  modeTools: CanvasCommand[];
  shortcutTools: CanvasCommand[];

  @Input() disableScaledTools = false;
  @Output() toolSelected: EventEmitter<CanvasCommand> = new EventEmitter<CanvasCommand>();

  readonly unsubscribe = new Subject();

  constructor(stateService: StateService, toolsService: ToolsService) {
    this.enableDetachedWindowSelect$ = stateService.enableDetachedWindowSelect$.pipe(takeUntil(this.unsubscribe));
    this.takeoffTools = toolsService.getTakeoffTools(true);
    this.nonTakeoffTools = toolsService.getNonTakeoffTools(true);
    this.modeTools = toolsService.getModeTools(true);
    this.shortcutTools = toolsService.getShortcutTools(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }
}
