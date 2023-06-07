import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-auto-rename-drawings-selection',
  templateUrl: './auto-rename-drawings-selection.component.html',
  styleUrls: ['./auto-rename-drawings-selection.component.scss'],
})
export class AutoRenameDrawingsSelectionComponent {
  @Output() selectionCancel = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onSelectionCancelled() {
    this.selectionCancel.emit();
  }
}