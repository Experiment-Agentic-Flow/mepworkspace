import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Component, OnInit, Input, Output, EventEmitter, HostListener, OnDestroy } from '@angular/core';
import { ContractPayloadModel, CloseoutFacade, SubContractorGroup, NewSubContractorGroupModel } from '@hcworkspace/persist';
import { takeWhile } from 'rxjs/operators';



@Component({
  selector: 'mep-subgrouplist',
  templateUrl: './subgrouplist.component.html',
  styleUrls: ['./subgrouplist.component.scss']
})
export class SubgrouplistComponent implements OnInit, OnDestroy {

  @Input() currencyCode: string;
  @Output() saveSubContractor: EventEmitter<ContractPayloadModel> = new EventEmitter();
 
  contractPayLoadModelAsync = this.closeoutFacade.sub$;
  subAsync = this.closeoutFacade.subGroups$;
  private currentlyEditingSubContractorGroup: SubContractorGroup;
  private originalSubContractorGroupName: string;
  subContractorGroupsModels: SubContractorGroup[] = [];
  subContractorGroupDataSource: DataSource;
  contractPayloadModel: ContractPayloadModel;
  alive=true;
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit(): void {
  
 
  }

  @Input()
  set subContractorGroups(subContractorGroups: SubContractorGroup[]) {

    if(!this.isSubContractorGroupEditValid()) this.cancelEdit(this.currentlyEditingSubContractorGroup);

    this.subContractorGroupsModels = subContractorGroups ? subContractorGroups.map(subContractorGroup => {
      return this.currentlyEditingSubContractorGroup && subContractorGroup.id === this.currentlyEditingSubContractorGroup.id ? this.currentlyEditingSubContractorGroup : new NewSubContractorGroupModel(subContractorGroup)
    }) : [];

    this.subContractorGroupDataSource = new DataSource({
      store: new ArrayStore({
        data: this.subContractorGroupsModels,
       })
    });

    // if (this.subContractorGroupsModels) {
    //   const addedGroup = this.subContractorGroupsModels.find(x => x.name === 'Add Group');
    //   if (addedGroup) {
    //     this.beginEdit(addedGroup);
    //   }
    // }
  }


isEditing(subContractorGroup: SubContractorGroup) {
  if (!this.currentlyEditingSubContractorGroup) { return false; }

  return subContractorGroup.id === this.currentlyEditingSubContractorGroup.id;
}

  beginEdit(subContractorGroup: SubContractorGroup) {
    this.currentlyEditingSubContractorGroup = subContractorGroup;
    this.originalSubContractorGroupName = subContractorGroup.name;
  }

  footerDataChange(data: SubContractorGroup) {
    this.closeoutFacade.updateSub(data);
  }

  acceptEdit(subContractorGroup: SubContractorGroup) {

    if (!this.currentlyEditingSubContractorGroup) { return; }
    this.currentlyEditingSubContractorGroup = null;
   

    if (this.originalSubContractorGroupName && this.originalSubContractorGroupName.trim() !== subContractorGroup.name.trim()) {

      this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x=>{
       const subContractorGroupRecIndex = x.groups.findIndex(y=>y.id === subContractorGroup.id);
       x.groups[subContractorGroupRecIndex].name = subContractorGroup.name;
       this.contractPayloadModel = x;
      });
     
      this.saveSubContractor.emit(this.contractPayloadModel);
    }
  }

  deleteSubGroup(e:string){
    this.contractPayLoadModelAsync.pipe(takeWhile(() => this.alive)).subscribe(x=>{
      const subContractorGroupRecIndex = x.groups.findIndex(y=>y.id === e);
      x.groups[subContractorGroupRecIndex].deleted = true;
      this.contractPayloadModel = x;
     });
    
    this.saveSubContractor.emit(this.contractPayloadModel);
     
  }

  cancelEdit(subContractorGroup: SubContractorGroup) {
    if (!this.currentlyEditingSubContractorGroup) { return; }

    this.currentlyEditingSubContractorGroup = null;
    subContractorGroup.name = this.originalSubContractorGroupName;
 
  }

  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch(key) {
      case 'Enter':
        if(!this.isSubContractorGroupEditValid()){
          return;
        }
        this.acceptEdit(this.currentlyEditingSubContractorGroup);
        break;
       
        
      case 'Escape':
        this.cancelEdit(this.currentlyEditingSubContractorGroup);
        break;
    }
    return true;
  }

  @HostListener('document:mouseup', ["$event.target.attributes.getNamedItem('data-save')"])
  handleMouseup(save: Attr) {

    if(!this.isSubContractorGroupEditValid())
    {
      this.cancelEdit(this.currentlyEditingSubContractorGroup);
      return false;
    }
    else if(!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingSubContractorGroup);
      //this.acceptEditSubContractor(this.currentlyEditingSubContractor)
    }
    return true;
  }

  onSaveSubContractor(e: ContractPayloadModel){
    this.saveSubContractor.emit(e);
  }

  private isSubContractorGroupEditValid() {
    return this.currentlyEditingSubContractorGroup 
    && this.currentlyEditingSubContractorGroup.name.trim() !== '';
 
  }
  ngOnDestroy() {
    this.alive = false;
  }
}