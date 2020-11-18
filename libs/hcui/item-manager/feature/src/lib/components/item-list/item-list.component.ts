import { AfterViewInit, Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  ActiveArea,
  AreaType,
  CreateCustomItemFormModel,
  ItemManagerChildComponent,
  ItemManagerFacade,
  ItemManagerObject,
  Origin,
  PartViewModel,
  QuantityIs,
  QuantityType
} from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { DxDataGridComponent } from "devextreme-angular";
import { Observable } from 'rxjs';
import { distinctUntilChanged, takeWhile } from 'rxjs/operators';
import { FormGroup } from '@angular/forms';
import { ItemManagerStateService } from '../../application-services/item-manager-state.service';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})

export class ItemManagerListComponent implements OnInit, OnDestroy, AfterViewInit, ItemManagerChildComponent {
  @ViewChild('itemListGrid') itemListGrid: DxDataGridComponent;
  itemSelected: EventEmitter<any> = new EventEmitter();

  alive = true;
  _partList = [];
  collectionView: null;
  industry: string;
  region: string;
  _filter: string;
  listId: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;
  isMaterialVisible = true;
  isItemTypeVisible = true;
  isSizeVisible = true;
  locale: string;
  isGridRendered = false;
  partListData$: Observable<PartViewModel[]>;
  quantityIsSource = ["Count Based", "Length Based"];

  createCustomItemModalState$: Observable<boolean>;
  materialsList$: Observable<string[]>;
  itemTypesList$: Observable<string[]>;
  manufacturersList$: Observable<string[]>;
  activeArea$: Observable<ActiveArea>;
  selectCachedCreateCustomItemFormData$ : Observable<CreateCustomItemFormModel>;
  clearForm$ : Observable<boolean>;
  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  selectedPartId: string;
  selectedPartName: string;
  createCustomItemViewModel: CreateCustomItemFormModel;
  customItemForm: FormGroup;
  selectedItemListId: string;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService,
    private itemManagerStateService: ItemManagerStateService
  ) {
    appSettingsFacade.companySettings$.pipe(takeWhile(()=>this.alive)).subscribe((companySettings) => {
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

    this.partListData$ = this.itemManagerFacade.partList$.pipe(takeWhile( () => this.alive));
    this.createCustomItemModalState$ = this.itemManagerFacade.createCustomItemModalState$;
    this.materialsList$ = this.itemManagerFacade.materialsList$;  
    this.itemTypesList$ = this.itemManagerFacade.itemTypesList$;      
    this.manufacturersList$ = this.itemManagerFacade.manufacturersList$;          
    
    this.activeArea$ = this.itemManagerFacade.activeArea$;
    this.selectCachedCreateCustomItemFormData$ = this.itemManagerFacade.selectCachedCreateCustomItemFormData$;
    this.clearForm$ = this.itemManagerFacade.clearForm$;
    this.itemManagerFacade.selectedItemId$.pipe(takeWhile( () => this.alive)).subscribe(partId => this.selectedPartId = partId);
    this.itemManagerFacade.selectedPartName$.pipe(takeWhile( () => this.alive)).subscribe(partName => this.selectedPartName = partName);
  
    this.isSwissRegion$ = this.itemManagerStateService.isSwissRegion$;
    this.isEUContent$ = this.itemManagerStateService.isEUContent$;
    this.companyIndustry$ = this.itemManagerStateService.companyIndustry$;
  }

  ngOnInit() {
    this.currentFolderInfo$.subscribe((folderInfo) => {
      this.populateNavItems(folderInfo);
    });

  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.loadItemList(this.activeArea.id, Origin.ItemManager, this.region);
    this.itemManagerFacade.loadItemListParts(this.activeArea.id);
  }

  getSizes(options) {
    return options.data ? {store: options.data.sizes} : {store:[]};
  }

  calculateQuantityIsValue = (rowData) :string => {
    const quantityIs: Array<QuantityType> = [
      { value: QuantityIs.CountBased, localizedLabelKey: 'count-based' },
      { value: QuantityIs.LengthBased, localizedLabelKey: 'length-based' }];

    const localizedKey = quantityIs.find(q => q.value == rowData.quantityIs)?.localizedLabelKey || '';
    return this.translocoService.translate(`itemManager.createCustomItem.${localizedKey}`);
  };

  updateRowSelection(e) {
    if ( e.rowIndex === undefined)
      return;

    if ( e.columnIndex === 0) {
      const grid = this.itemListGrid.instance;
      if ( grid.isRowSelected(e.data)) {
        // bug in dxgrid deselect() when selection mode is single, setTimeout is one way around
        // https://supportcenter.devexpress.com/ticket/details/t367007/dxdatagrid-how-to-deselect-row-in-single-selection-mode
        setTimeout(() => {
          grid.deselectRows(e.data);
          this.itemManagerFacade.setSelectedItem(undefined);
        });
      }
      else {
        grid.selectRowsByIndexes([e.rowIndex]);
        const selectedId = grid.getSelectedRowsData()[0]?.id;
        this.itemManagerFacade.setSelectedItem(selectedId);
      }
    }
  }

  onGridReady(e) {
    if ( !this.isGridRendered ) {
      this.isGridRendered = true;
    }
  }

  setSizeCellValue(rowData){
    if (rowData && rowData.sizes && rowData.sizes.length > 0){
      return rowData.sizes[0];
    }
    return null;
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

  deleteItem() {
    if (this.selectedPartId) {
      const result = this.showDeleteConfirmationDialog(this.selectedPartName);
      if (result) {
        result.show().then((dialogResult: any) =>{
          if (dialogResult) {
            this.itemManagerFacade.deletePart(this.selectedPartId);
          }
        });
      }
    }
  }

  showDeleteConfirmationDialog(itemDescription: string) {
    let title, message, confirmButtonLabel, cancelButtonLabel;
      const translationRootKey = 'itemManager.createCustomItem.deleteDialog';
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

  onLoadMaterialsList() {
    this.itemManagerFacade.loadMaterialsList();
  }

  onLoadItemTypesList() {
    this.itemManagerFacade.loadItemTypesList();
  }

  onLoadManufacturersList() {
    this.itemManagerFacade.loadManufacturersList();
  }

  onCreateCustomItem(customItem: CreateCustomItemFormModel) {
    this.itemManagerFacade.createCustomItem(customItem)
  }

  onCloseCreateCustomItemModal() {
    this.itemManagerFacade.closeCreateCustomItemModal();
  }

  onUpdateCreateItemFormState(event) {
    this.itemManagerFacade.updateCreateItemFormState(event.formState, event.itemList);
  }

  onSetClearForm(clearForm: boolean) {
    this.itemManagerFacade.setClearForm(clearForm);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
