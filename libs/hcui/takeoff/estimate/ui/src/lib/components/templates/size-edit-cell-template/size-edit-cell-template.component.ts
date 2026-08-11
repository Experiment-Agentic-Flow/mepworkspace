import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-size-edit-cell-template',
  templateUrl: './size-edit-cell-template.component.html',
  styleUrls: ['./size-edit-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SizeEditCellTemplateComponent {
  private sizeFirstIndex = 0;
  private sizeLastIndex = 2;

  constructor() {}

  changeSizeValue(cellInfo) {
    cellInfo.data.sizeString = cellInfo.data.sizes.filter((x) => !!x?.trim()).join('x');
    cellInfo.setValue(cellInfo.data.sizes);
  }

  onKeyDown(e: KeyboardEvent, index: number, cellInfo) {
    if (e.key === 'Tab') {
      if (index === this.sizeLastIndex && !e.shiftKey) {
        e.cancelBubble = false;
      } else if (index === this.sizeFirstIndex && e.shiftKey) {
        e.cancelBubble = false;
      } else {
        e.cancelBubble = true;
      }
    } else if (e.key === 'Escape' && !!cellInfo.data.sizesOriginal) {
      cellInfo.data.sizes = cellInfo.data.sizesOriginal;
      cellInfo.data.sizeString = cellInfo.data.sizesOriginal.filter((x) => !!x?.trim()).join('x');
    }
  }

  onFocus(e) {
    const edit = e.target as HTMLTextAreaElement;
    edit.select();
  }
}
