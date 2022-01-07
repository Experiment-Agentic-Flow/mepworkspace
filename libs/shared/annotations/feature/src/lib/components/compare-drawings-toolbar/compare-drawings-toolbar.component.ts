import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss']
})
export class CompareDrawingsToolbarComponent {

  /* To be uncommented in ticket HON-13260
  @Input() activeDrawing: Drawing;
  @Input() selectedDrawingToCompare: Drawing; */

  @Output() deactivateDrawingCompareModeInToolBar = new EventEmitter<any>();

  cancelDrawingCompare(): void {
    this.deactivateDrawingCompareModeInToolBar.emit();
  }

}
