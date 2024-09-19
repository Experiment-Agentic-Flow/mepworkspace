import { Component, Input, OnInit } from '@angular/core';
import { ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-popup-files',
  templateUrl: './popup-files.component.html',
  styleUrl: './popup-files.component.scss',
})
export class PopupFilesComponent implements OnInit {
  readonly availablePopupTypes = PopupType;
  @Input() files: ProductFile[];
  @Input() popupType: string;

  dataSource: ProductFile[];

  ngOnInit() {
    this.dataSource = [...this.files];
  }

  onDelete(event) {
    this.dataSource = this.dataSource.filter((item) => item.id !== event.data.id);
    //TODO: remove from download list using NGRX
  }
}
