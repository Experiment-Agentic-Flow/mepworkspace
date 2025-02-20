import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { ContractPayloadModel, SubContractor } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-subquotelist',
  templateUrl: './subquotelist.component.html',
  styleUrls: ['./subquotelist.component.scss'],
  standalone: false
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
  isV2Estimate: boolean;
  estimateId: string;
  alive = true;

  constructor(private closeoutFacade: CloseoutFacade, private estimatesFacade: HcuiEstimatesFacade) {}

  ngOnInit() {
    // if (this.subContractors) {
    //   const addedQuote = this.subContractors.find(x => x.name === 'Add Quote');
    //   if (addedQuote) {
    //     this.beginEdit(addedQuote);
    //   }
    // }

    this.estimatesFacade.selectedEstimate$.pipe(takeWhile(() => this.alive)).subscribe((selectedEstimate) => {
      this.estimateId = selectedEstimate?.id;
      if (selectedEstimate?.version === 2) {
        this.isV2Estimate = true;
      } else {
        this.isV2Estimate = false;
      }
    });
  }

  isEditing(e: SubContractor) {
    if (!this.currentlyEditingSubContractor) {
      return false;
    }
    return e.id === this.currentlyEditingSubContractor.id;
  }

  //begin edit
  beginEdit(subContractor: SubContractor) {
    this.currentlyEditingSubContractor = subContractor;
    this.originalSubContractorName = subContractor.name;
    //this.originalLumpSum = subContractor.lumpSum;
  }

  acceptEdit(subContractor: SubContractor) {
    if (!this.currentlyEditingSubContractor) {
      return;
    }
    this.currentlyEditingSubContractor = null;

    if (
      this.originalSubContractorName &&
      (this.originalSubContractorName.trim() !== subContractor.name.trim() ||
        this.originalLumpSum !== subContractor.lumpSum)
    ) {
      this.isV2Estimate
        ? this.closeoutFacade.updateQuoteUsingLineItemData(subContractor, this.estimateId)
        : this.closeoutFacade.updateQuote(subContractor);
    }
  }

  cancelEdit(subContractor: SubContractor) {
    if (!this.currentlyEditingSubContractor) {
      return;
    }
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
    } else if (!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingSubContractor);
    }
    return true;
  }

  deleteSubContractor(e: SubContractor) {
    e.deleted = true;
    this.isV2Estimate
      ? this.closeoutFacade.updateQuoteUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateQuote(e);
  }
  private isSubContractorEditValid() {
    return this.currentlyEditingSubContractor && this.currentlyEditingSubContractor.name.trim() !== '';
    // && this.currentlyEditingSubContractor.lumpSum >= 0;
  }

  onUseQuote(e: SubContractor, index) {
    e.active = true;
    this.isV2Estimate
      ? this.closeoutFacade.updateQuoteUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateQuote(e);
  }

  onUpdateQuote(e: SubContractor, index) {
    this.isV2Estimate
      ? this.closeoutFacade.updateQuoteUsingLineItemData(e, this.estimateId)
      : this.closeoutFacade.updateQuote(e);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
