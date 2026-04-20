import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { Export } from '@hcworkspace/building-materials-publications/file-generation/model';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-files-grid',
  imports: [CommonModule, DxDataGridModule],
  templateUrl: './files-grid.component.html',
  styleUrls: ['./files-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesGridComponent {
  readonly files = input<Export[]>();

  protected readonly gridPageSize = 10;

  showFileActions() {}
}
