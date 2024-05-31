import { Component, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ImportItemsFacade, UploadFile } from '@hcworkspace/shared/estimating/item-library/data-access';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
})
export class ImportItemsComponent {
  @Input() isPopupVisible: boolean;
  @Output() popupClosed: EventEmitter<boolean> = new EventEmitter();

  selectedFile: UploadFile;

  constructor(private importItemFacade: ImportItemsFacade) {
    this.importItemFacade.selectedFile$.pipe(takeUntilDestroyed()).subscribe((file) => {
      this.selectedFile = file;
    });
  }

  uploadFile(event) {
    if (event.value.length === 0) return;

    this.importItemFacade.fileSelected(Guid.create().toString(), event.value[0]);
  }

  cancelImport() {
    if (!!this.selectedFile) {
      this.importItemFacade.fileUploadCancelled(this.selectedFile);
    }

    this.popupClosed.emit();
  }

  cancelFileUpload() {
    this.importItemFacade.fileUploadCancelled(this.selectedFile);
  }
}
