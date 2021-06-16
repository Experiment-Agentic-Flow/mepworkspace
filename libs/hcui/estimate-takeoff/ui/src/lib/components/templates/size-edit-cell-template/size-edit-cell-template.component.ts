import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-size-edit-cell-template',
  templateUrl: './size-edit-cell-template.component.html',
  styleUrls: ['./size-edit-cell-template.component.scss'],
})
export class SizeEditCellTemplateComponent implements OnInit {
private sizeFirstIndex=0;
private sizeLastIndex=2;
  constructor() {}
  ngOnInit(): void {}
  changeSizeValue(cellInfo)
  {
    cellInfo.setValue(cellInfo.data.sizes);
  }
  onKeyDown(e: KeyboardEvent, index) {
    if (e.key === 'Tab') {
      if (index === this.sizeLastIndex&& !e.shiftKey) {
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
