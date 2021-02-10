import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  ActiveArea,
  AreaType,
  CustomItemFormModel,
  ItemManagerChildComponent,
  ItemManagerFacade,
  ItemManagerObject,
  Origin,
  PartViewModel
} from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { DxDataGridComponent } from "devextreme-angular";
import { combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, filter, takeWhile, withLatestFrom } from 'rxjs/operators';
import * as _ from 'lodash';
import { ItemManagerStateService } from '../../application-services/item-manager-state.service';
import { CreateCustomItemComponent } from '../create-custom-item/create-custom-item.component';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})

export class ItemManagerListComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild('itemListGrid') itemListGrid: DxDataGridComponent;
  @ViewChild('createCustomItem') createCustomItem: CreateCustomItemComponent;

  itemSelected: EventEmitter<any> = new EventEmitter();

  alive = true;
  itemListParts$: Observable<PartViewModel[]>;
  isDataLoaded = false;
  industry: string;
  region: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;
  isMaterialVisible = true;
  isItemTypeVisible = true;
  isSizeVisible = true;
  isGridRendered = false;

  createCustomItemModalState$: Observable<boolean>;
  materialsList$: Observable<string[]>;
  itemTypesList$: Observable<string[]>;
  manufacturersList$: Observable<string[]>;
  activeArea$: Observable<ActiveArea>;
  selectCachedCreateCustomItemFormData$ : Observable<CustomItemFormModel>;
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  selectedPartId: string;
  selectedPartName: string;
  selectedItemId: string;
  sidePanelOpen = false;
  featureFlagData$ = this.itemManagerStateService.featureFlagData$;
  selectedItem: CustomItemFormModel;
  canEdit = false;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService,
    private itemManagerStateService: ItemManagerStateService
  ) {

    this.itemManagerFacade.resetFolderState();

    this.appSettingsFacade.companySettings$.pipe(takeWhile(()=>this.alive)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
      this.isMaterialVisible = ( this.region === Discriminator.US || this.region === Discriminator.CA ) && this.industry === DiscriminatorIndustry.Mechanical;
      this.isItemTypeVisible = ( this.region === Discriminator.US || this.region === Discriminator.CA );
      this.isSizeVisible = this.region !== Discriminator.CH;
    });

    let id = this.route.snapshot.paramMap.get('listId');
    this.activeArea = {id: id, isItemList: true, type: AreaType.ItemLists}
    this.itemManagerFacade.setSelectedArea(this.activeArea);

    this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$.pipe(takeWhile( () => this.alive),
      distinctUntilChanged((previous, current) => {
        return previous.parentFolders === current.parentFolders &&
          previous.childFolders === current.childFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name
      })
    );

    this.createCustomItemModalState$ = this.itemManagerFacade.createCustomItemModalState$;
    this.itemListParts$ = this.itemManagerFacade.partList$;
    this.activeArea$ = this.itemManagerFacade.activeArea$;
    this.selectCachedCreateCustomItemFormData$ = this.itemManagerFacade.selectCachedCreateCustomItemFormData$;
    this.itemManagerFacade.selectedItemId$.pipe(takeWhile( () => this.alive)).subscribe(partId => this.selectedPartId = partId);
    this.itemManagerFacade.selectedPartName$.pipe(takeWhile( () => this.alive)).subscribe(partName => this.selectedPartName = partName);

    this.isSwissRegion$ = this.itemManagerStateService.isSwissRegion$;
    this.isEUContent$ = this.itemManagerStateService.isEUContent$;
    this.companyIndustry$ = this.itemManagerStateService.companyIndustry$;

    this.itemManagerFacade.loadMaterialsList();
    this.itemManagerFacade.loadItemTypesList();
    this.itemManagerFacade.loadManufacturersList();

    this.materialsList$ = this.itemManagerFacade.materialsList$;
    this.itemTypesList$ = this.itemManagerFacade.itemTypesList$;
    this.manufacturersList$ = this.itemManagerFacade.manufacturersList$;

    this.createCustomItemModalState$.pipe(takeWhile(() => this.alive)).subscribe(state =>this.sidePanelOpen = state); 

    this.featureFlagData$.pipe(takeWhile(() => this.alive)).subscribe(data => this.canEdit = data.TruEst_EditItem);
  }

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
    .subscribe(
      (([_, folderInfo]) => {
        this.populateNavItems(folderInfo);
        this.isDataLoaded = true;
      })
    )
  }

  calculateQuantityIsValue = (rowData) :string => {
    const i18nkeys = ['count-based','length-based'];
    if ( rowData.quantityIs in i18nkeys ) {
      return this.translocoService.translate(`createCustomItem.${i18nkeys[rowData.quantityIs]}`);
    }
    return '';
  };

  updateRowSelection(e) {
    // Ignore clicking header cells etc
    if ( e.rowIndex === undefined) { return; }

    // TODO: initially setup to do custom row selection with selector cell on left
    // This custom row select/deselct code maybe can be removed or modified af we move to mep-grid

    const grid = this.itemListGrid.instance;
    if ( grid.isRowSelected(e.data.id) ) {
      // bug in dxgrid deselect() when selection mode is single, setTimeout is one way around
      // https://supportcenter.devexpress.com/ticket/details/t367007/dxdatagrid-how-to-deselect-row-in-single-selection-mode
      setTimeout(() => {
        grid.deselectRows(e.data.id);
        this.selectedItemId = undefined;
        this.itemManagerFacade.setSelectedItem(undefined);
        this.selectedItem = undefined;
      });
    }
    else {
      grid.selectRowsByIndexes([e.rowIndex]);
      this.selectedItemId = grid.getSelectedRowsData()[0]?.id;
      this.itemManagerFacade.setSelectedItem(this.selectedItemId);
      this.selectedItem = grid.getSelectedRowsData()[0];
    }
    

    // HON-6133 for readonly cells with [allowEditing]="false", onCellClick events will trigger row selection
    // so we need to stop events propagating here
    // https://supportcenter.devexpress.com/ticket/details/t511109/dxdatagrid-how-to-avoid-row-selection-on-clicking-a-readonly-column
    e.event.stopImmediatePropagation();
  }

  onGridReady(e) {
    if ( !this.isGridRendered ) {
      this.isGridRendered = true;
    }
    //to reselect an edited row after grid has updated its data
    if (this.selectedItemId && !this.itemListGrid.instance.isRowSelected(this.selectedItemId)) {
      this.itemListGrid.instance.selectRows([this.selectedItemId],false);
    }
  }

  onCellPrepared(e) {
    if(e && e.cellElement && e.column && e.data) {
      e.cellElement.id = `${e.column.dataField}-${e.data.id}`;
    }
  }

  populateNavItems(breadCrumbData: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(breadCrumbData.isItemList ? breadCrumbData.name : "");
    for (let i = breadCrumbData.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: breadCrumbData.parentFolders[i].name,
        path:
          i == breadCrumbData.parentFolders.length - 1
            ? '/mycontent/'
            : '/mycontent/' + breadCrumbData.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }

    let child = breadCrumbData.childFolders.find(x => x.id === this.activeArea.id);
    if (child) {
      crumbs.push({ name: child.name, path: '' });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  addItem() {
    throw new Error("Method not implemented.");
  }

  editItem() {
    throw new Error("Method not implemented.");
  }
  
  onEditItemClicked() {
    if (!this.sidePanelOpen) {
      this.itemManagerFacade.openCreateCustomItemModal();
    } else {
      this.itemManagerFacade.closeCreateCustomItemModal();
    }
  }

  deleteItem() {
    if (this.selectedPartId) {
      const result = this.showDeleteConfirmationDialog(this.selectedPartName);
      if (result) {
        result.show().then((dialogResult: any) =>{
          if (dialogResult) {
            this.itemManagerFacade.deletePart(this.selectedPartId);
            this.selectedItemId = undefined;
            this.itemManagerFacade.setSelectedItem(undefined);
            this.selectedItem = undefined;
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

    return custom({
      title,
      messageHtml: message,
      buttons: [
        <dxButtonOptions>{
          text: cancelButtonLabel,
          elementAttr: { class: 'modal-cancel-button' },
          onClick: e =>  false
        },
        <dxButtonOptions>{
          text: confirmButtonLabel,
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => true
        }
      ],
      showTitle: true
    });
  }

  clearSelectedItem() {
    throw new Error("Method not implemented.");
  }

  onCreateCustomItem(customItem: CustomItemFormModel) {
    customItem.parentId = this.activeArea.id;
    this.itemManagerFacade.createCustomItem(customItem)
  }

  onEditCustomItem(customItem: CustomItemFormModel) {
    customItem.parentId = this.activeArea.id;
    customItem.id = this.selectedItemId;
    this.itemManagerFacade.editCustomItem(customItem);
    this.closePanel();
  }

  closePanel() {
    this.itemManagerFacade.closeCreateCustomItemModal();
  }

  onUpdateCreateItemFormState(formState) {
    this.itemManagerFacade.updateCreateItemFormState(formState, this.activeArea.id);
  }

  onCancelEditClicked() {
    if (this.selectedItemId){
      this.closePanel();
    }
  }

  onOpen() {
    this.createCustomItem?.onOpen();
  }

  ngOnDestroy() {
    // for some reason the reset not running when navigating away from /mycontent to /estimates so we run it in constructor as well
    this.itemManagerFacade.resetFolderState();
    this.alive = false;
  }
}
