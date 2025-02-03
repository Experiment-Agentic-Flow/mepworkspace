import { Component, EventEmitter, Input, Output, computed, input } from '@angular/core';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';

@Component({
  selector: 'mep-canvas-navigation-toolbar',
  templateUrl: './canvas-navigation-toolbar.component.html',
  styleUrls: ['./canvas-navigation-toolbar.component.scss'],
})
export class CanvasNavigationToolbarComponent {
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;
  readonly isInDrawingCompareMode = input(false);
  @Input() detachedMode = false;

  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() viewsSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() drawingsSelected: EventEmitter<boolean> = new EventEmitter<boolean>();

  filterActive = false;
  viewsActive = false;
  drawingsActive = false;

  readonly navButtonsDataSource = computed(() => {
    const dataSource = [this.config.select, this.config.pan, this.config.zoomIn, this.config.zoomOut];
    if (!this.isInDrawingCompareMode()) {
      dataSource.push(this.config.actualSize);
      dataSource.push(this.config.fitToWindow);
    }
    return dataSource;
  });

  readonly rotationButtonsDataSource = [this.config.rotateDrawingLeft, this.config.rotateDrawingRight];

  constructor(private config: NavigationToolbarButtonsConfig) {}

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
