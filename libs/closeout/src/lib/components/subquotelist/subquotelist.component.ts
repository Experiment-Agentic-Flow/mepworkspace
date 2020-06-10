import { Component, OnInit, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { SubContractor, ContractPayloadModel } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-subquotelist',
  templateUrl: './subquotelist.component.html',
  styleUrls: ['./subquotelist.component.scss']
})
export class SubquotelistComponent implements OnInit {
  @Input() subContractors: SubContractor[];
  @Input() index: number;
  @Input() currencySymbol$: Observable<string>;


  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  subContractorGroupAsync = this.closeoutFacade.subGroups$;
  contractPayloadModel: ContractPayloadModel;
  currentlyEditingSubContractor: SubContractor;
  originalSubContractorName: string;
  originalLumpSum: number;

  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    // if (this.subContractors) {
    //   const addedQuote = this.subContractors.find(x => x.name === 'Add Quote');
    //   if (addedQuote) {
    //     this.beginEdit(addedQuote);
    //   }
    // }
  }

  isEditing(e: SubContractor) {
    if (!this.currentlyEditingSubContractor) { return false; }
    return e.id === this.currentlyEditingSubContractor.id;

  }

  //begin edit
  beginEdit(subContractor: SubContractor) {
    this.currentlyEditingSubContractor = subContractor;
    this.originalSubContractorName = subContractor.name;
    //this.originalLumpSum = subContractor.lumpSum;
  }

  acceptEdit(subContractor: SubContractor) {

    if (!this.currentlyEditingSubContractor) { return; }
    this.currentlyEditingSubContractor = null;


    if (this.originalSubContractorName
      && (this.originalSubContractorName.trim() !== subContractor.name.trim()
        || this.originalLumpSum !== subContractor.lumpSum)
    ) {
      this.closeoutFacade.updateQuote(subContractor);
    }
  }


  cancelEdit(subContractor: SubContractor) {
    if (!this.currentlyEditingSubContractor) { return; }
    this.currentlyEditingSubContractor = null;
    subContractor.name = this.originalSubContractorName;
  }


  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch (key) {
      case 'Enter':
        if (!this.isSubContractorEditValid()) {
          return;
        }
        this.acceptEdit(this.currentlyEditingSubContractor);
        break;
      case 'Escape':
        this.cancelEdit(this.currentlyEditingSubContractor);
        break;
    }
    return true;
  }

  @HostListener('document:mouseup', ["$event.target.attributes.getNamedItem('data-save')"])
  handleMouseup(save: Attr) {

    if (!this.isSubContractorEditValid()) {
      this.cancelEdit(this.currentlyEditingSubContractor);
    }
    else if (!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingSubContractor);
    }
    return true;
  }

  deleteSubContractor(e: SubContractor) {
    e.deleted = true;
    this.closeoutFacade.updateQuote(e);
  }
  private isSubContractorEditValid() {
    return this.currentlyEditingSubContractor
      && this.currentlyEditingSubContractor.name.trim() !== '';
    // && this.currentlyEditingSubContractor.lumpSum >= 0;
  }

  onUseQuote(e: SubContractor, index) {
    e.active = true;
    this.closeoutFacade.updateQuote(e);
  }

  onUpdateQuote(e: SubContractor, index) {
    this.closeoutFacade.updateQuote(e);
  }

}
