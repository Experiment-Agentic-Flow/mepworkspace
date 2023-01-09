import { Component, OnInit, Output, EventEmitter, Input, ViewChild, OnDestroy, AfterViewChecked } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { CostItem } from '@hcworkspace/ecui/shared/estimates/feature';
//import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemFieldNames, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/feature';
import {
  WbsType as WbsTypeVM,
  WbsType,
  //WbsTypeDto,
  WbsTypeClients
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
// import { EstimateDataAccess } from 'libs/twineui/estimates/feature/src/lib/services/EstimateDataAccess';
// import {
//   EstimateService,
//   EstimateItemService,
//   EstimateTotalsService
// } from '@twineworkspace/twineui/estimates/data-access';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';

import {
  GrandCostItem,
  ItemRow,
  ItemRowCollections,
  RecalcedChanges
} from '@hcworkspace/ecui/shared/cost-library/feature';

import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { TabsComponent } from 'libs/ecui/ui-common/src/lib/components/tabs/tabs.component';
import { FieldPath, FieldUtils, FocusHelper } from '@hcworkspace/ecui/utils-common';
import { FileHelper } from 'libs/ecui/utils-common/src/lib/components/file-helper/file-helper';
import { ChipItem, FilterChipConfig, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { ItemFormItemRowComponent } from '@hcworkspace/ecui/shared/components';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { TypeId } from '../../data/TypeId';
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

@Component({
  selector: 'twineworkspace-item-explorer',
  templateUrl: './item-explorer.component.html',
  styleUrls: ['./item-explorer.component.scss']
})
export class ItemExplorerComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild(TabsComponent) tabsComp: TabsComponent;

  @Input() id: string; // this is the HTML id of the containing twineworkspace-bs-component-modal
  @Input('estimateItem') set setEstimateItem(estimateItem: EstimateItem) {
    if (estimateItem)
      this.init(estimateItem);
  }

  public init(estimateItem: EstimateItem) {
    if (estimateItem) {
      const firstTime = estimateItem.id !== this.estimateItem.id;
      this.estimateItem = estimateItem;
      this.memo = this.estimateItem.memo;
      this.note = this.estimateItem.note;
      this.imageId = this.estimateItem.imageId;
      this.imageName = this.estimateItem.imageName;
      this.imageUploaded = true;

      this.wbsHierarchies = estimateItem.estimate.wbsHierarchies.getAll();      
      this.labEqCrews = estimateItem.estimate.labEqCrews.getAll() as LabEqCrewDto[];      
      this.labEqFleets = estimateItem.estimate.labEqFleets.getAll() as LabEqCrewDto[];      
      this.labEqDbs = estimateItem.estimate.labEqDatabases.getAll() as LabEqDbDto[];      
      this.labEqLaborRateTables = estimateItem.estimate.labEqLaborRateTables.getAll() as LabEqRateTableDto[];      
      this.labEqEquipmentRateTables = estimateItem.estimate.labEqEquipmentRateTables.getAll() as LabEqRateTableDto[];      
      
      this.keyQuantityTypes = estimateItem.estimate.keyQuantityTypes.getAll();      
      if (this.keyQuantityTypes.length === 0) 
        this.itemColumnInfos = this.allItemColumnInfos.filter(ci => ci.fieldName !== FieldPath.nameof<EstimateItem>("keyQuantityType"));
      else
        this.itemColumnInfos = [...this.allItemColumnInfos];    

      // the item explorer uses the checkbox WBS list and to make that work, we have
      // to remove unassigned items for the set of WBSes.  Related to MEPTW-3584
      // estimateItem.getWbsItemsAsArray().forEach(wbsItem => {
      //   if (wbsItem.isUnassignedWbsItem)
      //       estimateItem.removeWbsItemByCode(wbsItem, true);
      // });

      if (estimateItem.imageId) {
        this.itemService.downloadImage(estimateItem.imageId).subscribe(res => {
          if (res !== undefined) {
            this.imageUploaded = false;
            this.imgSrc = 'data:image/png;base64,' + res;
          }
        },
          (error) => {
            // stop spinner on error 
            this.imageUploaded = false;
            if (error) {
              this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.downloadingImage'), SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);
            }
          });
      } else {
        this.imageUploaded = false;
      }
      this.filterWbsTypes();
      this.collections = {
        units: this.units,
        formulas: this.formulas,
        wbsTypes: this.wbsHierarchies.map(wh => { new WbsTypeVM(wh.id, wh.code, wh.name)}) as unknown as WbsTypeVM[],
        keyQuantityTypes: this.keyQuantityTypes,
        costCenters: [],
        labEqCrews: this.labEqCrews,
        labEqFleets: this.labEqFleets,
        labEqLaborRateTables: this.labEqLaborRateTables,
        labEqEquipmentRateTables: this.labEqEquipmentRateTables,
        labEqDbs: this.labEqDbs,
        systemCostTypes: (this.estimateItem.estimate.costTypes.getAll() as unknown) as CostType[]
      };
      this.itemRow = new ItemRow(estimateItem, this.collections, []);
      this.itemRow.typeId = TypeId.EstimateItem;
      //this.wbsChanged = true

      this.setupSelectedHierWbsTypes(firstTime);
      this.itemHasChanged = false;
      this.focusOnCode();
    }
  }
  @Output() close = new EventEmitter();

  itemRow: ItemRow;
  //wbsChanged: boolean;
  collections: ItemRowCollections;
  estimateItem: EstimateItem;
  backgroundColor = '#F3F3F7';
  fileNameMax = 165;
  memoMax = 1000;
  noteMax = 1000;
  memo = '';
  note = '';
  file: any;
  @Input() imgSrc: string | ArrayBuffer;
  fileRemoved: boolean;
  private readonly _reader = new FileReader();
  accept = FileHelper.acceptImageExts;
  focusHelper: FocusHelper;
  imageId: string;
  imageName: string;
  imageUploaded = false;
  disableApply = true;
  units: UnitWithCode[] = [];
  formulas: Formula[] = [];
  wbsHierarchies: WbsHierarchy[] = [];
  labEqDbs: LabEqDbDto[] = [];
  labEqCrews: LabEqCrewDto[] = [];
  labEqFleets: LabEqCrewDto[] = [];
  labEqLaborRateTables: LabEqRateTableDto[] = [];
  labEqEquipmentRateTables: LabEqRateTableDto[] = [];
  keyQuantityTypes: KeyQuantityType[];
  private unsubscribe = new Subject<void>();
  errorCode: string;
  selectedHierWbsTypes: WbsHierarchy[] = [];
  collapseChildWbsLists: Subject<any> = new Subject();
  estimateWbsTypes: WbsType[] = [];
  itemHasChanged = false;
  wbsChipConfig = new FilterChipConfig();
  selectedChipWbsTypeIds: string[] = [];
  
  public itemColumnInfos: { fieldName: string; fieldDisplayName: string; width: string }[] = [];
  public allItemColumnInfos: { fieldName: string; fieldDisplayName: string; width: string }[] = [
    { fieldName: 'code', fieldDisplayName: 'Item Code', width: '12%' }, //150
    { fieldName: 'description', fieldDisplayName: 'Description', width: '28%' }, //500
    { fieldName: 'takeoffQuantity', fieldDisplayName: 'Takeoff Quantity', width: '15%' },
    { fieldName: 'takeoffQuantityMultiplier', fieldDisplayName: 'Multiplier', width: '12%' },
    { fieldName: 'takeoffQuantityAdjusted', fieldDisplayName: 'Adjusted Quantity', width: '20%' },
    { fieldName: 'isTaxable', fieldDisplayName: 'Taxable', width: '10%' },
    { fieldName: 'takeoffUnit', fieldDisplayName: 'Unit', width: '10%' }, //150
    { fieldName: 'keyQuantityType', fieldDisplayName: 'Unit', width: '14%' }, //150
    { fieldName: 'formulaId', fieldDisplayName: 'Formula', width: '15%' }, //250
    { fieldName: ItemFieldNames.costTypes, fieldDisplayName: 'Cost Type', width: '19%' }, //250
    { fieldName: ItemFieldNames.wbsTypes, fieldDisplayName: 'Wbs', width: '19%' }
  ];

  constructor(
    private readonly translation: TranslocoService,
    private readonly unitRepository: UnitRepository,
    private readonly formulaRepository: FormulaRepository,
    private itemService: CostLibraryItemService,
    private readonly _snackbarService: SnackbarService
  ) {
    this.estimateItem = new EstimateItem('', '');
    this.collections = {
      units: [],
      wbsTypes: [],
      costCenters: [],
      systemCostTypes: [],
      keyQuantityTypes: [], 
      labEqDbs: [],
      labEqCrews: [],
      labEqFleets: [],
      labEqLaborRateTables: [],
      labEqEquipmentRateTables: [],  
      formulas: []
    };
    this.itemColumnInfos = [...this.allItemColumnInfos];    
    this.itemRow = new ItemRow(this.estimateItem, this.collections, []);
    this.itemRow.typeId = TypeId.EstimateItem;

    this.focusHelper = new FocusHelper();

    //Load the image as URL to display in UI.
    this._reader.onloadend = () => {
      this.imgSrc = this.getSourceFromReader();
    };
  }

  selectedChipWbsType(chipItem: ChipItem) {
    const hiers = this.wbsHierarchies;
    const hier = hiers.find(h => h.id == chipItem.id);
    
    if (chipItem.isSelected) {
      this.selectedChipWbsTypeIds.push(chipItem.id);
      if (hier)
        this.selectedHierWbsTypes.push(hier);
    }
    else {
      this.selectedChipWbsTypeIds.remove(chipItem.id);
      if (hier) {
        this.selectedHierWbsTypes.remove(hier);
      }
    }
  }

  private getSourceFromReader(): string {
    if (typeof this._reader.result === 'string') return Object.throwIfUndefined<string>(this._reader.result);

    return '';
  }

  public translate(key: string): string {
    return this.translation.translate('itemsContainer.' + key);
  }

  public translateRowContainer(key: string): string {
    return this.translation.translate('itemRowContainer.' + key);
  }
  /* TODO: Uncomment if needed
  public myTlM(key: string): string {
    return this.translation.translate('costLibrary.' + key);
  }*/
  ngOnInit() {
    const holders: { [key: string]: string } = {};
    holders[FieldPath.nameof<EstimateItem>("code")] = this.translate('placeHolders.code');
    holders[FieldPath.nameof<EstimateItem>("description")] = this.translate('placeHolders.description');
    holders[FieldPath.nameof<EstimateItem>("formulaId")] = this.translate('placeHolders.formulaName');
    holders[FieldPath.nameof<EstimateItem>("takeoffUnit")] = this.translate('placeHolders.takeoffUnit');
    holders[FieldPath.nameof<EstimateItem>("keyQuantityType")] = this.translate('placeHolders.keyQuantityType');    
    holders[ItemFieldNames.costTypes] = this.translate('placeHolders.costTypes');
    holders['wbs'] = this.translate('placeHolders.wbs');
    ItemFormItemRowComponent.dataEntryPlaceHolders = holders;

    this.unitRepository.getUnits().subscribe(units => {
      //this.unitSearchProvider.setItems(units);
      this.units = units;
      this.collections.units = this.units;
    });


    //load all the system formulas
    this.formulaRepository.getFormulas().subscribe(
      data => {
        this.formulas = data;
        this.formulas.sort((a, b) => FieldUtils.compareStrings(a.name, b.name));//a.name.toLocaleLowerCase().localeCompare(b.name.toLocaleLowerCase()));
        this.collections.formulas = this.formulas;
      }
      // ,(error) => {
      //   console.log("Error getting formulas", error);
      // }
    );

    this.focusOnCode();
  }

  private focusOnCode() {
    const fieldNameToSetFocusOnNew = FieldPath.nameof<EstimateItem>('code');
    const elementIdFocus = ItemFormItemRowComponent.generateElementId(this.itemRow, fieldNameToSetFocusOnNew);
    this.focusHelper.requestFocusOnId(elementIdFocus);
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  filterWbsTypes() {
    const wbsesToShow = this.wbsHierarchies.filter(wt => {
      //TODO: should we include offline type if the item is assigned to it?
      if (wt.wbsTypeClient === WbsTypeClients.system && wt.isOnline)
        return wt;
      if (wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === this.estimateItem.estimateId)
        return wt;
    });
    this.wbsHierarchies = wbsesToShow;
  }
  updateMemoOrNote(){
    if (this.memo !== this.estimateItem.memo) {
      this.memo = this.memo.trim();
      this.disableApply = false;
    }
    if (this.note !== this.estimateItem.note) {
      this.note = this.note.trim();
      this.disableApply = false;
    }
  }


  updateEstimateItem() {
    // const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(
    //   this.estimateService,
    //   this.estimateItemsService,
    //   this.mepEstimate,
    //   this.estimate,
    //   this.estimateTotalsService
    // );

    if (this.memo !== this.estimateItem.memo) {
      this.memo = this.memo.trim();
      this.estimateItem.memo = this.memo;
    }
    if (this.note !== this.estimateItem.note) {
      this.note = this.note.trim();
      this.estimateItem.note = this.note;
    }
    if (this.fileRemoved) {
      this.estimateItem.imageId = '';
      this.estimateItem.imageName = '';
    } else if (this.estimateItem.imageId !== this.imageId) {
      this.estimateItem.imageId = this.imageId;
      this.estimateItem.imageName = this.imageName;
    }

    // Commenting out estimateDataAccess, let the caller handle this
    //estimateDataAccess.updateItem(this.estimateItem.typeId, this.estimateItem, '', {}, ChangeMethod.CellEdit);

    // Deselecting a WBS just hides it from UI, not unassigning it from the item
    // the item explorer uses the checkbox WBS list and to make that work,
    // we had to remove unassigned items for the set of WBSes.  Add them back.  Related to MEPTW-3584
    this.estimateItem.estimate.wbsTypes.forEach(wbsType => {
      if ( ! this.estimateItem.wbsItemsByCode[wbsType.code]) {
        this.estimateItem.updateWbsItemByCode(wbsType.unassignedWbsItem);
      }
    });

    this.onClose(this.estimateItem);
    this.disableApply = true;
  }

  onClose(estimateItem?: EstimateItem) {
    this.file = null;
    this.imgSrc = '';
    this.imageId = '';
    this.imageName = '';
    this.close.emit(estimateItem);
  }
  
  onCancel() {
    this.onClose();
    this.disableApply = true;
  }


  itemFieldChanged(itemRowchange: object) {
    this.itemHasChanged = true;
    /* Why loops thru empty object?
    Object.keys({}).forEach(key => {
      this.itemRow.itemUpdated(key);
    });*/
  }
  textFieldChanged(event){
    this.disableApply = false;
  }
  selectWbs(event){
    this.disableApply = false;
  }

  onFocusOut(event: FocusEvent) {
    if (
      !event ||
      !(event as FocusEvent).relatedTarget ||
      !document.getElementById('itemRow').contains((event as FocusEvent).relatedTarget as HTMLElement)
    ) {
      const dropdown = document.getElementById('item:' + this.estimateItem.id + ':wbsList');
      if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
      }
    }
  }
 
  setupSelectedHierWbsTypes(firstTime: boolean) {
    const hiers = this.estimateItem.estimate.wbsHierarchies.getAll();

    if (firstTime) {
      // this is the first time
      this.selectedChipWbsTypeIds.clear();
      this.selectedHierWbsTypes.clear();
      hiers.forEach(h => {
        // initially select only system and estimate wbs types that are assigned to this item
        if (h.isOnline && this.estimateItem.hasWbsHier(h) && h.wbsTypes && h.wbsTypes.length) {
          this.selectedChipWbsTypeIds.push(h.id);
          this.selectedHierWbsTypes.push(h);
        }
      });
    }
    else {
      // first, look for wbs types in the existing list that have gone offline or unassigned
      for (let ix = 0; ix < this.selectedHierWbsTypes.length; ix++) {
        const hier = this.selectedHierWbsTypes[ix];
        const wbsHierarchy = this.wbsHierarchies.find(d => d.id === hier.id);
        if (!wbsHierarchy || !wbsHierarchy.isOnline) {
          if (!this.estimateItem.hasWbsHier(hier))
            this.selectedChipWbsTypeIds.remove(hier.id);
        }
      }

      // then select the wbs types of the chips that are turned on
      this.selectedHierWbsTypes.clear();
      this.selectedChipWbsTypeIds.forEach(id => {
        const hier = hiers.find(h => h.id === id);
        this.selectedHierWbsTypes.push(hier);
      });
    }
  }

  collapseWbsLists(dummy: any) {
    this.collapseChildWbsLists.next(1);
  }

  get wbsTypes() {
    return this.estimateWbsTypes;
  }

  costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, recalcedChanges: RecalcedChanges) {
    this.itemHasChanged = true;

    let costItemValues = {};
    const itemValues = {};
    const values = recalcedChanges.values;

    Object.keys(values).forEach(key => {
      if (key === EstimateItem.nameof('costItemsByCode') || key === EstimateItem.nameof('costs')) {
        costItemValues = values[key][costItem.costType.code];
      } else {
        itemValues[key] = values[key];
      }
    });

    if (Object.keys(costItemValues).length) {
      const costItemChanges: RecalcedChanges = { fieldName: recalcedChanges.fieldName, values: costItemValues };
      itemRow.costItemUpdated(costItem, costItemChanges);
    }

    if (recalcedChanges.fieldName === FieldPath.nameof<CostItem>("flags")) {
      let rc = new RecalcedChanges();
      rc.fieldName = recalcedChanges.fieldName;
      rc.values = {};
      rc.values[FieldPath.nameof<CostItem>("conversionByUnit")] = costItem.conversionByUnit;
      rc.values[FieldPath.nameof<CostItem>("conversionAdjustedByUnit")] = costItem.conversionAdjustedByUnit;

      itemRow.costItemUpdated(costItem, rc);
    }

    Object.keys(itemValues).forEach(key => {
      itemRow.itemUpdated(key);
    });
    this.disableApply = false;
  }

  // TODO: Uncomment when grandCostItem is needed
  grandCostItemFieldChanged(itemRow: ItemRow, /*grandCostItem: GrandCostItem,*/ values: object) {
    this.itemHasChanged = true;
    const itemValues = {};

    Object.keys(values).forEach(key => {
      if (key === EstimateItem.nameof('costItemsByCode') || key === EstimateItem.nameof('costs')) {
        Object.keys(values[key]).forEach(code => {
          const costItem = itemRow.costItems.firstOrDefault(ci => ci.costType.code === code);
          if (costItem) {
            const costItemValues = values[key][code];
            if (Object.keys(costItemValues).length) {
              const costItemChanges: RecalcedChanges = { fieldName: '', values: costItemValues };
              itemRow.costItemUpdated(costItem, costItemChanges);
            }
          }
        });
      } else {
        itemValues[key] = values[key];
      }
    });

    Object.keys(itemValues).forEach(key => {
      itemRow.itemUpdated(key);
    });
    this.disableApply = false;
  }

  onAddImageDivClick(event: MouseEvent) {
    if (!this.file && !this.imgSrc) {
      this.fileBrowse(event);
    }
  }

  setImageFile(event) {
    const files = event.target.files;
    if (!files || files.length < 1) {
      this.file = null;
      return;
    }

    const file = files[0];
    if (FileHelper.isImageFile(file.name)) this.file = file;
  }

  // File upload
  setFile(event) {
    this.setImageFile(event);
    if (this.file) {
      if (this.file.name.length > this.fileNameMax) {
        this.file = null;
        this.onCancel();
        this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.fileNameMax'), SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);
      } else {
        this.imageUploaded = true;
        // Load image as a base64 encoded URI
        this._reader.readAsDataURL(this.file);
        this.fileRemoved = false;
        const formData: FormData = new FormData();
        formData.append('file', this.file, this.file.name);
        formData.append('Id', this.estimateItem.id);

        this.itemService.uploadImage(formData).subscribe(
          imageId => {
            // assign the Id to Est item
            this.imageUploaded = false;
            this.imageId = imageId;
            this.imageName = this.file.name;
          },
          (error) => {
            this.imageUploaded = false;
            this.errorCode = this.translation.translate('errorMessages.errorUplodingImage');
            this.file = null;
            this.imgSrc = "";
            this.showSnackbar(this.translation.translate('errorMessageForServiceFailures.uploadingImage'), SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);
          }
        );
      }
    }
    this.disableApply = false;
  }

    // Snackbar stuff
    public showSnackbar(
      message: string,
      actionType: SnackbarEntryActionType,
      messageType : SnackbarEntryMessageType
    ) {
      this._snackbarService.show('Estimate Item', messageType, message, actionType);
    }
    
  retryUpload() {
    this.file = null;
    this.imgSrc = '';
    this.errorCode = '';
  }

  fileBrowse(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (!this.file) {
      // tslint:disable-next-line: deprecation
      event.stopImmediatePropagation();
      fileInput.click();
    }
  }

  fileRemove(event: MouseEvent) {
    const fileInput = document.querySelector('#file') as HTMLInputElement;
    if (this.file || this.imgSrc) {
      // tslint:disable-next-line: deprecation
      event.stopImmediatePropagation();
      this.file = null;
      // Remove file from input and state
      fileInput.value = '';
      this.imgSrc = '';
      this.fileRemoved = true;
      this.imageId = '';
      this.imageName = '';
    }
  }
}
