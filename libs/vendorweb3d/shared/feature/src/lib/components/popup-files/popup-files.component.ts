import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-popup-files',
  templateUrl: './popup-files.component.html',
  styleUrl: './popup-files.component.scss',
})
export class PopupFilesComponent {
  readonly availablePopupTypes = PopupType;
  @Input()
  set files(value: ProductFile[]) {
    this.dataSource = value;
  }

  @Input() popupType: string;
  @Output() selectEvent: EventEmitter<ProductFile[]> = new EventEmitter<ProductFile[]>();
  @Output() deleteEvent: EventEmitter<number> = new EventEmitter<number>();

  dataSource: ProductFile[];

  onDelete(event) {
    this.deleteEvent.emit(event.data.id);
  }

  //TODO: load file when api will be implemented
  // onLoad(event) {}

  onSelectionChanged(event) {
    this.selectEvent.emit(event.selectedRowsData);
  }
}
