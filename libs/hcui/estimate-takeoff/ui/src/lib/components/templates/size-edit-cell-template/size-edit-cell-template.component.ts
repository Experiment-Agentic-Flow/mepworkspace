import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-size-edit-cell-template',
  templateUrl: './size-edit-cell-template.component.html',
  styleUrls: ['./size-edit-cell-template.component.scss'],
})
export class SizeEditCellTemplateComponent implements OnInit {
  constructor() {}
  ngOnInit(): void {}
  changeSizeValue(cellInfo)
  {
    cellInfo.setValue(cellInfo.data.sizes);
  }
  onKeyDown(e: KeyboardEvent, index) {
    if (e.key === 'Tab') {
      if (index == '2' && !e.shiftKey) {
        e.cancelBubble = false;
      } else if (index == '0' && e.shiftKey) {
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
