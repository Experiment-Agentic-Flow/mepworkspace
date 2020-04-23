import { Component, OnInit, AfterViewInit, EventEmitter, ViewChild } from '@angular/core';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { ActiveArea } from '../../models/active-area';
import { Observable } from 'rxjs';
import { TakeoffList } from '../../models/takeoff-list.model';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})

export class TakeoffListsComponent implements ItemManagerChildComponent, OnInit {
  @ViewChild("ItemManagerModal", { static: false }) modal: DxPopupComponent;
  takeoffLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedItem$: Observable<string>;
  modalParameters: any;

  constructor(private translocoService: TranslocoService, private itemManagerFacade: ItemManagerFacade) {
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
    this.selectedItem$ = this.itemManagerFacade.selectedItemId$;
  }

  ngOnInit() {
    this.itemManagerFacade.loadTakeoffLists();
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

    this.modalParameters = {
      action: "create",
      type: itemType,
      title: this.translocoService.translate("itemManager.createTakeoffList"),
      label: this.translocoService.translate("itemManager.takeoffListName"),
      placeholder: this.translocoService.translate("itemManager.takeoffListName"),
      cancel: this.translocoService.translate("cancel"),
      submit: this.translocoService.translate("itemManager.createTakeoffList"),
      submitButtonIsEnabled: this.submitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      sender: this
    };
  }

  deleteItem(): void {
    throw new Error("Method not implemented.");
  }


  modalCallback(data) {
    this.itemManagerFacade.addTakeoffList(data.input);
    this.modal.instance.hide();
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  onModalHidden(event) {
    this.modalParameters.input = null;
  }

  selectTakeOffList(takeOffList: TakeoffList){
    this.itemManagerFacade.setSelectedItem(takeOffList ? takeOffList.id : undefined);
  }

  public addItem(itemType): void {
    //Todo
  }

  public editItem(): void {
    //Todo
  }

  public deleteItem(): void {
    //Todo
  }
}
