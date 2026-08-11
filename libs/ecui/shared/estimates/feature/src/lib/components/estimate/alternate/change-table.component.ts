import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { WbsHierarchy } from '../../../data/WbsHierarchy';

@Component({
  selector: 'twineworkspace-change-table',
  templateUrl: './change-table.component.html',
  styleUrls: ['./change-table.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChangeTableComponent {
  @Input() items: WbsHierarchy[] = [];
  @Input() set currentId(value: string) {
    this._currentId = this.selectedId = value;
  }
  @Output() close = new EventEmitter<string>();

  selectedId: string = '';
  get okDisabled() {
    return this._currentId === this.selectedId;
  }

  onCancel() {
    this.selectedId = this._currentId;
    this.close.emit(undefined);
  }

  onOk() {
    this.close.emit(this.selectedId);
  }

  itemChanged(id: string) {
    this.selectedId = id;
  }

  private _currentId: string = '';
}
