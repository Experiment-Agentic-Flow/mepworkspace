import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-view-toolbar',
  templateUrl: './drawing-view-toolbar.component.html',
  styleUrls: ['./drawing-view-toolbar.component.scss'],
})
export class DrawingViewToolbarComponent implements OnInit, OnDestroy {
  @Input() canRotate;
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;
  @Input() isInDrawingCompareMode = false;
  @Input() detachedMode = false;
  @Input() keybindings;
  @Input() toolbarPosition = 'center';

  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() viewsSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() drawingsSelected: EventEmitter<boolean> = new EventEmitter<boolean>();

  navigationTools: CanvasCommand[];
  filterActive = false;
  viewsActive = false;
  drawingsActive = false;
  featureFlagData$ = this.stateService.featureFlagData$;

  private readonly unsubscribe$ = new Subject();

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private toolsService: ToolsService,
    private stateService: StateService
  ) {
    this.navigationTools = this.toolsService.getNavigationTools();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit() {
    if (this.detachedMode) {
      this.stateService.enableDetachedWindowSelect$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((enableDetachedWindowSelectMode) => {
          if (!enableDetachedWindowSelectMode) {
            this.navigationTools = this.navigationTools.filter((el) => el.id !== 'canvasToolSelect');
          }
        });
    }

    if (this.isInDrawingCompareMode) {
      const tools = ['canvasToolPan', 'canvasToolZoomIn', 'canvasToolZoomOut'];
      this.navigationTools = this.navigationTools.filter((el) => tools.includes(el?.id));
    }

    this.activeCanvasService.annotationMode.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.navigationTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleMode) {
          tool.state = value === tool.tool?.name;
        }
      });
    });
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }

  deselectFiltersAndViews() {
    this.viewsActive = false;
    this.filterActive = false;
    this.drawingsActive = false;
  }

  onFilterSelected() {
    this.viewsActive = false;
    this.drawingsActive = false;
    this.filterActive = !this.filterActive;
    this.filterSelected.emit(this.filterActive);
  }

  onViewsSelected() {
    this.filterActive = false;
    this.drawingsActive = false;
    this.viewsActive = !this.viewsActive;
    this.viewsSelected.emit(this.viewsActive);
  }

  onDrawingsSelected() {
    this.filterActive = false;
    this.viewsActive = false;
    this.drawingsActive = !this.drawingsActive;
    this.drawingsSelected.emit(this.drawingsActive);
  }
}
