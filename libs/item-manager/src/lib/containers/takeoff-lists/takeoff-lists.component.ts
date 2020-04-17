import { Component, OnInit, AfterViewInit, EventEmitter, ViewChild } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements OnInit, AfterViewInit, ItemManagerChildComponent {
  @ViewChild("ItemManagerModal", { static: false }) modal: DxPopupComponent;
  itemSelected: EventEmitter<any> = new EventEmitter();
  modalParameters: any;

  constructor(
    private itemManagerFacade: ItemManagerFacade, 
    private translocoService: TranslocoService
    ) { }
 

  ngAfterViewInit(): void {
    this.itemManagerFacade.setSelectedArea(ActiveArea.TakeoffLists);
  }

  ngOnInit() {
  }

  submitButtonIsEnabled(input: string) {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  editItem(): void {
    throw new Error("Method not implemented.");
  }

  addItem(itemType) {
    this.modalParameters = null;
    if (itemType === "folder") {
      this.modalParameters = {
        action: "create",
        type: itemType,
        title: this.translocoService.translate("itemManager.addNewFolder"),
        label: this.translocoService.translate("itemManager.folderName"),
        placeholder: this.translocoService.translate("itemManager.folderName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.addFolder"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this
      };

    }
    else if (itemType === "itemList") {
      this.modalParameters = {
        action: "create",
        type: itemType,
        title: this.translocoService.translate("itemManager.addNewItemList"),
        label: this.translocoService.translate("itemManager.itemListName"),
        placeholder: this.translocoService.translate("itemManager.itemListName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.addItemList"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this
      };
    }
    else
      return;
  }

  deleteItem(): void {
    throw new Error("Method not implemented.");
  }
  

  modalCallback(data) {
    this.modal.instance.hide();
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

}
