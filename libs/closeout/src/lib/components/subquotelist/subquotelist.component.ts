import { Component, OnInit, Input, Output, EventEmitter, HostListener, OnDestroy } from '@angular/core';
import { SubContractor, ContractPayloadModel, CloseoutFacade } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-subquotelist',
  templateUrl: './subquotelist.component.html',
  styleUrls: ['./subquotelist.component.scss']
})
export class SubquotelistComponent implements OnInit, OnDestroy {
  @Input() subContractors: SubContractor[];
  @Input() index: number;
  @Input() currencyCode: string;


  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  subContractorGroupAsync = this.closeoutFacade.subGroups$;
  contractPayloadModel: ContractPayloadModel;
  private currentlyEditingSubContractor: SubContractor;
  private originalSubContractorName: string;
  private originalLumpSum: number;
  alive = true;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    // if (this.subContractors) {

    //   const idx = this.subContractors.length - 1 - this.subContractors.slice().reverse().findIndex( (o) => o.name === 'Add Quote' );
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
    this.originalLumpSum = subContractor.lumpSum;
  }

  acceptEdit(subContractor: SubContractor) {

    if (!this.currentlyEditingSubContractor) { return; }
    this.currentlyEditingSubContractor = null;


    if (this.originalSubContractorName
      && (this.originalSubContractorName.trim() !== subContractor.name.trim()
        || this.originalLumpSum !== subContractor.lumpSum)
    ) {

      this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
        x.groups.forEach(y => {
          const subContractorIndex = y.subContractors.findIndex(z => z.id === subContractor.id);
          if (subContractorIndex !== -1) {
            y.subContractors[subContractorIndex] = subContractor;
            this.contractPayloadModel = x;
            return;
          }
        });
      });

      this.saveSubContractor.emit(this.contractPayloadModel);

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
      return false;
    }
    else if (!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingSubContractor);
    }
    return true;
  }

  deleteSubContractor(e: string) {
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      x.groups.forEach(y => {
        const subContractorIndex = y.subContractors.findIndex(z => z.id === e);
        if (subContractorIndex !== -1) {
          y.subContractors[subContractorIndex].deleted = true;
          this.contractPayloadModel = x;
          return;
        }
      });
    });

    this.saveSubContractor.emit(this.contractPayloadModel);
  }
  private isSubContractorEditValid() {
    return this.currentlyEditingSubContractor
      && this.currentlyEditingSubContractor.name.trim() !== '';
    // && this.currentlyEditingSubContractor.lumpSum >= 0;
  }

  onUseQuote(e: SubContractor, index) {

    //find the subContractorGroup that this subContractor/quote rolls up to
    let subContractorGroupIndex = -1;
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.contractPayloadModel = x;
      x.groups.forEach(fi => {
        const subContractorGroupRec = fi.subContractors.find(fj => fj.id === e.id);

        if (subContractorGroupRec) {
          subContractorGroupIndex = fi.subContractors.findIndex(fj => fj.id === e.id);
        }
      });

      x.groups[subContractorGroupIndex].subContractors.forEach(b => {
        b.using = false;
      });

      x.groups[subContractorGroupIndex].subContractors[index].using = true;

      this.contractPayloadModel = x;
    });

    
    this.saveSubContractor.emit(this.contractPayloadModel);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
