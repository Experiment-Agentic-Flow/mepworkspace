import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-drawings-list-panel-item',
  templateUrl: './drawings-list-panel-item.component.html',
  styleUrls: ['./drawings-list-panel-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DrawingsListPanelItemComponent {
  private _drawing: Drawing;

  @Input()
  set drawing(value: Drawing) {
    this._drawing = value;
  }

  get drawing(): Drawing {
    return this._drawing;
  }

  @Input() activeDrawing: Drawing;
  @Input() detachedMode: boolean = false;
  @Input() index: number;
  @Output() setActiveDrawing = new EventEmitter<string>();
  @Output() openInDetachedWindow: EventEmitter<string> = new EventEmitter<string>();

  onOpenInDetachedWindow(drawingId: string) {
    this.openInDetachedWindow.emit(drawingId);
  }

  onSetActiveDrawing(drawingId: string) {
    this.setActiveDrawing.emit(drawingId);
  }
}
