import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
})
export class ImportItemsComponent {
  @Input() isPopupVisible: boolean;
  @Output() popupClosed: EventEmitter<boolean> = new EventEmitter();

  invalidFileFormat = false;

  cancelImport() {
    this.popupClosed.emit();
  }

  uploadFile(e): void {
    this.invalidFileFormat = e.value[0].type !== "application/json";
  }
}
