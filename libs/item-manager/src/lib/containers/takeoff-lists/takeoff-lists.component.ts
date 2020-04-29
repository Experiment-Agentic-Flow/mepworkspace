import {Component, OnInit, EventEmitter, ViewChild, OnDestroy} from '@angular/core';
import {takeUntil, takeWhile} from 'rxjs/operators';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { AreaType } from '../../models/area-type';
import {Observable, Subject} from 'rxjs';
import { TakeoffList } from '../../models/takeoff-list.model';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})

export class TakeoffListsComponent implements ItemManagerChildComponent, OnInit, OnDestroy {
  @ViewChild("ItemManagerModal", { static: false }) modal: DxPopupComponent;
  takeoffLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedItemId$: Observable<string>;
  modalParameters: any;
  isAlive$ : Subject<boolean> = new Subject<boolean>();
  selectedElement: HTMLElement;

  constructor(private translocoService: TranslocoService, private itemManagerFacade: ItemManagerFacade) {
    this.itemManagerFacade.setSelectedArea({ id:'', isItemList: false, type: AreaType.TakeoffLists });
    this.takeoffLists$ = this.itemManagerFacade.takeoffLists$;
    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;
    this.isAlive$.next(true); //remove this if not needed.

    this.selectedItemId$.pipe(takeUntil(this.isAlive$)).subscribe(
        selectedValue => {
          this.selectedElement = document.getElementById(selectedValue)
        }
    );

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

  editItem(): void {
    throw new Error("Method not implemented.");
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

  get takeoffListsTitle() {
    // Using the provided service over the transloco structural directive as the directive appears to be interfering with access to the view child.
    // The TestBed cannot find the list element when the directive is used. Possibly related to: https://github.com/ngneat/transloco/issues/92
    return this.translocoService.translate("itemManager.takeoffLists")
  }

  selectTakeOffList(takeOffList: TakeoffList) {
    this.itemManagerFacade.setSelectedItem(takeOffList ? takeOffList.id : undefined);
    this.selectedElement && this.selectedElement.scrollIntoView();
  }

  clearSelectedItem(): void {
    this.itemManagerFacade.setSelectedItem(undefined);
  }

  ngOnDestroy(): void {
    this.isAlive$.next(false);
    this.isAlive$.complete();
  }
}
