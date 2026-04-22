import { Component, CUSTOM_ELEMENTS_SCHEMA, input } from '@angular/core';
import { Export, ExportFileActions } from '@hcworkspace/building-materials-publications/file-generation/model';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { FileActionsMenuComponent } from './file-actions-menu/file-actions-menu.component';

@Component({
  selector: 'mep-files-grid',
  imports: [DxDataGridModule, FileActionsMenuComponent],
  templateUrl: './files-grid.component.html',
  styleUrls: ['./files-grid.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesGridComponent {
  protected readonly gridPageSize = 10;

  readonly files = input<Export[]>();

  executeFileAction(action: ExportFileActions, file: Export) {
    //TODO: implement file action handling
  }
}
