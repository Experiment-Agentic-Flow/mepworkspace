import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-files-grid',
  imports: [CommonModule, DxDataGridModule],
  templateUrl: './files-grid.component.html',
  styleUrls: ['./files-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesGridComponent {
  files = input<{ items: any[]; totalItems: number }>();

  constructor() {}

  showFileActions() {}
}
