import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SubContractorGroup, CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-subgroupfooter',
  templateUrl: './subgroupfooter.component.html',
  styleUrls: ['./subgroupfooter.component.scss']
})

export class SubgroupfooterComponent implements OnInit {

  @Input() subContractorGroup: SubContractorGroup;
  @Output() dataChanged: EventEmitter<SubContractorGroup> = new EventEmitter();
  constructor() { }

  ngOnInit() {
  }

  onDataChange(e) {
    this.dataChanged.emit(this.subContractorGroup);
  }

  onFocusInAction(e: any) {
      const inputEl = e.element.querySelector(".dx-texteditor-input");
      setTimeout(() => {
      inputEl.selectionStart = 0;
      inputEl.selectionEnd = inputEl.value.length;
    }, 700);    
  }
}
