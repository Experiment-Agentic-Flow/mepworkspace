import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  ActiveArea,
  AreaType,
  CustomItemFormModel,
  ItemManagerFacade,
  ItemManagerObject,
  Origin,
  PartViewModel,
} from '@hcworkspace/hcui/item-manager/data-access';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { distinctUntilChanged, filter, takeWhile, withLatestFrom } from 'rxjs/operators';
import { CreateCustomItemComponent } from '../create-custom-item/create-custom-item.component';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss'],
})
export class ItemManagerListComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild('createCustomItem') createCustomItem: CreateCustomItemComponent;

  itemSelected: EventEmitter<any> = new EventEmitter();

  alive = true;
  itemListParts$: Observable<PartViewModel[]>;
  isDataLoaded = false;
  industry: string;
  region: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;
  isGridRendered = false;
  toolbarItems = [];
  menuItemDisabled$ = new BehaviorSubject(true);
  materialsList$: Observable<string[]>;
  itemTypesList$: Observable<string[]>;
  manufacturersList$: Observable<string[]>;
  selectCachedCreateCustomItemFormData$: Observable<CustomItemFormModel>;
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  selectedPartId: string;
  selectedPartName: string;
  selectedItemId: string;
  isSliderOpen = false;
  inEditMode = false;
  selectedItem: CustomItemFormModel;
  deselectRow$ = new BehaviorSubject(false);

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService
  ) {
    this.itemManagerFacade.resetFolderState();

    this.appSettingsFacade.applicationSettings$.pipe(takeWhile(() => this.alive)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
    });

    let id = this.route.snapshot.paramMap.get('listId');
    this.activeArea = { id: id, isItemList: true, type: AreaType.ItemLists };

    this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$.pipe(
      takeWhile(() => this.alive),
      distinctUntilChanged((previous, current) => {
        return (
          previous.parentFolders === current.parentFolders &&
          previous.childFolders === current.childFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name
        );
      })
    );

    this.itemListParts$ = this.itemManagerFacade.partList$;
    this.selectCachedCreateCustomItemFormData$ = this.itemManagerFacade.selectCachedCreateCustomItemFormData$;
    this.itemManagerFacade.selectedItemId$
      .pipe(takeWhile(() => this.alive))
      .subscribe((partId) => (this.selectedPartId = partId));
    this.itemManagerFacade.selectedPartName$
      .pipe(takeWhile(() => this.alive))
      .subscribe((partName) => (this.selectedPartName = partName));

    this.itemManagerFacade.loadMaterialsList();
    this.itemManagerFacade.loadItemTypesList();
    this.itemManagerFacade.loadManufacturersList();

    this.materialsList$ = this.itemManagerFacade.materialsList$;
    this.itemTypesList$ = this.itemManagerFacade.itemTypesList$;
    this.manufacturersList$ = this.itemManagerFacade.manufacturersList$;

    this.setToolbarItems();
  }

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit() {
    this.isDataLoaded = false;

    this.itemManagerFacade.loadItemList(this.activeArea.id, Origin.ItemManager, this.region);
    this.itemManagerFacade.loadItemListParts(this.activeArea.id);

    combineLatest([this.itemManagerFacade.itemListLoaded$, this.itemManagerFacade.itemListPartsLoaded$])
      .pipe(
        filter(([itemListLoaded, itemListPartsLoaded]) => itemListLoaded && itemListPartsLoaded),
        withLatestFrom(this.currentFolderInfo$),
        takeWhile(() => this.alive)
      )
      .subscribe(([_, folderInfo]) => {
        this.populateNavItems(folderInfo);
        this.isDataLoaded = true;
      });
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        tooltipText: this.translocoService.translate('itemManagerFeature.itemManager.delete'),
        disableItem$: this.menuItemDisabled$,
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        tooltipText: this.translocoService.translate('itemManagerFeature.itemManager.edit'),
        disableItem$: this.menuItemDisabled$,
      }),
      createToolbarItem({
        ...defaultCreateToolbarItem,
        disableItem$: of(false),
        text: this.translocoService.translate('itemManagerFeature.itemManager.createItem'),
      }),
    ] as MEPToolbarItem[];
  }

  calculateQuantityIsValue = (rowData): string => {
    const i18nkeys = ['count-based', 'length-based'];
    if (rowData.quantityIs in i18nkeys) {
      return this.translocoService.translate(`createCustomItem.${i18nkeys[rowData.quantityIs]}`);
    }
    return '';
  };

  onRowSelection(e) {
    // if runs after form submission e is undefined
    if (e) {
      this.selectedItemId = e.id ?? undefined;
      this.itemManagerFacade.setSelectedItem(e.id ?? undefined);
      this.selectedItem = e;
      this.menuItemDisabled$.next(false);
    }
  }

  populateNavItems(breadCrumbData: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(breadCrumbData.isItemList ? breadCrumbData.name : '');
    for (let i = breadCrumbData.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: breadCrumbData.parentFolders[i].name,
        path:
          i == breadCrumbData.parentFolders.length - 1
            ? '/mycontent/item-library/'
            : '/mycontent/item-library/folders/' + breadCrumbData.parentFolders[i].id, // Path to root uses base path instead of id path
      });
    }

    let child = breadCrumbData.childFolders.find((x) => x.id === this.activeArea.id);
    if (child) {
      crumbs.push({ name: child.name, path: '' });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  addItem() {
    this.isSliderOpen = true;
    this.inEditMode = false;
  }

  editItem() {
    this.isSliderOpen = true;
    this.inEditMode = true;
  }

  deleteItem() {
    if (this.selectedPartId) {
      const result = this.showDeleteConfirmationDialog(this.selectedPartName);
      if (result) {
        result.show().then((dialogResult: any) => {
          if (dialogResult) {
            this.itemManagerFacade.deletePart(this.selectedPartId);
            this.clearSelectedItem(true);
          }
        });
      }
    }
  }

  showDeleteConfirmationDialog(itemDescription: string) {
    let title, message, confirmButtonLabel, cancelButtonLabel;
    const translationRootKey = 'createCustomItem.deleteDialog';
    title = this.translocoService.translate(`${translationRootKey}.title`);
    message = this.translocoService.translate(`${translationRootKey}.message`, { itemDescription });
    cancelButtonLabel = this.translocoService.translate(`${translationRootKey}.cancelButton`);
    confirmButtonLabel = this.translocoService.translate(`${translationRootKey}.confirmButton`);

    return this.dialogFns.custom({
      title,
      messageHtml: message,
      buttons: [
        <dxButtonOptions>{
          text: cancelButtonLabel,
          elementAttr: { class: 'modal-cancel-button' },
          onClick: (e) => false,
        },
        <dxButtonOptions>{
          text: confirmButtonLabel,
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => true,
        },
      ],
      showTitle: true,
    });
  }

  clearSelectedItem(internalCall = false) {
    // ItemManager component calls clearSelectedItem from a hostlistener (click add button, etc),
    // check for this to avoid duplicate calls to setSelectedItem()
    if (internalCall) {
      this.menuItemDisabled$.next(true);
      this.itemManagerFacade.setSelectedItem(undefined);
      this.selectedItemId = undefined;
      this.selectedItem = undefined;
      this.deselectRow$.next(true);
    }
  }

  onCreateCustomItem(customItem: CustomItemFormModel) {
    customItem.parentId = this.activeArea.id;
    this.itemManagerFacade.createCustomItem(customItem);
    this.closePanel();
    this.clearSelectedItem(true);
  }

  onEditCustomItem(customItem: CustomItemFormModel) {
    customItem.parentId = this.activeArea.id;
    customItem.id = this.selectedItemId;
    this.itemManagerFacade.editCustomItem(customItem);
    this.closePanel();
    // there is a grid reload/repaid happening after save, need to ensure item is deselected to disable buttons etc
    this.clearSelectedItem(true);
  }

  closePanel() {
    this.isSliderOpen = false;
    this.inEditMode = false;
  }

  onUpdateCreateItemFormState(formState) {
    this.itemManagerFacade.updateCreateItemFormState(formState, this.activeArea.id);
  }

  onCancelEditClicked() {
    if (this.selectedItemId) {
      this.closePanel();
    }
  }

  importFiles() {
    throw new Error('Method not implemented.');
  }

  ngOnDestroy() {
    // for some reason the reset not running when navigating away from /mycontent to /estimates so we run it in constructor as well
    this.itemManagerFacade.resetFolderState();
    this.alive = false;
  }
}
