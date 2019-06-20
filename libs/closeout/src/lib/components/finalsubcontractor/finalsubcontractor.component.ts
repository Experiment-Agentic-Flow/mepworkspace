import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SubContractorsPricingModel } from '@hcworkspace/persist';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-finalsubcontractor',
  templateUrl: './finalsubcontractor.component.html',
  styleUrls: ['./finalsubcontractor.component.scss', '../finalmaster/finalmaster.component.scss']
})
export class FinalsubcontractorComponent implements OnInit {
  @Input() subContractorsPricingModel: SubContractorsPricingModel;
  @Output() subContractorsChanged: EventEmitter<SubContractorsPricingModel> = new EventEmitter();

  constructor(private router: Router) { }

  ngOnInit() {
  }

  onDataChange(e) {
    this.subContractorsChanged.emit(this.subContractorsPricingModel);
  }

  onViewSubcontractor(){
    return this.router.navigate(['/closeout'], { queryParams: { startTab: 'subContractors' } });
  }
  
  onFocusInAction(e: any) {
    const inputEl = e.element.querySelector(".dx-texteditor-input");
    inputEl.selectionStart = 0;
    inputEl.selectionEnd = inputEl.value.length;
  }
}
