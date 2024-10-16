import { Component, effect, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Subject } from 'rxjs';
import { ToolsService } from '../../services/tools.service';

@Component({
  selector: 'mep-canvas-navigation-toolbar',
  templateUrl: './canvas-navigation-toolbar.component.html',
  styleUrls: ['./canvas-navigation-toolbar.component.scss'],
})
export class CanvasNavigationToolbarComponent implements OnInit, OnDestroy {
  @Input() canRotate = false;
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;
  @Input() isInDrawingCompareMode = false;
  @Input() detachedMode = false;
  @Input() keybindings;

  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() viewsSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() drawingsSelected: EventEmitter<boolean> = new EventEmitter<boolean>();

  navigationTools: CanvasCommand[];
  filterActive = false;
  viewsActive = false;
  drawingsActive = false;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private toolsService: ToolsService
  ) {
    this.navigationTools = this.toolsService.getNavigationTools();

    effect(() => {
      const canvasMode = this.sharedGraphicalTakeoffFacade.canvasMode();

      this.navigationTools.forEach((navTool) => {
        if (navTool.command === COMMAND.toggleMode) {
          navTool.state = canvasMode === navTool.commandArgs;
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit() {
    if (this.isInDrawingCompareMode) {
      const tools = ['canvasToolPan', 'canvasToolZoomIn', 'canvasToolZoomOut'];
      this.navigationTools = this.navigationTools.filter((el) => tools.includes(el?.id));
    }
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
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
