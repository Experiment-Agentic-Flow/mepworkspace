import { Component } from '@angular/core';

@Component({
  selector: 'mep-size-edit-cell-template',
  templateUrl: './size-edit-cell-template.component.html',
  styleUrls: ['./size-edit-cell-template.component.scss'],
})
export class SizeEditCellTemplateComponent {
  private sizeFirstIndex = 0;
  private sizeLastIndex = 2;

  constructor() {}

  changeSizeValue(cellInfo) {
    cellInfo.data.sizeString = cellInfo.data.sizes.filter((x) => x !== '' && x !== null).join('x');
    cellInfo.setValue(cellInfo.data.sizes);
  }

  onKeyDown(e: KeyboardEvent, index: number) {
    if (e.key === 'Tab') {
      if (index === this.sizeLastIndex && !e.shiftKey) {
        e.cancelBubble = false;
      } else if (index === this.sizeFirstIndex && e.shiftKey) {
        e.cancelBubble = false;
      } else {
        e.cancelBubble = true;
      }
    }
  }

  onFocus(e) {
    const edit = e.target as HTMLTextAreaElement;
    edit.select();
  }
}
