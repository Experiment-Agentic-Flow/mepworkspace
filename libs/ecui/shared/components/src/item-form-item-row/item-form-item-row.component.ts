import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { Observable, Subscription, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import {
  ItemDto,
  ItemFieldNames,
  CostLibraryItemService,
  Item as CLItem,
  CostDto,
  Cost as CostLibraryCostItem
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  DataType,
  DataTypeUtils,
  FieldPath,
  FormatParse,
  TranslationLanguageChanged
} from '@hcworkspace/ecui/utils-common';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
//TODO: import should be start with '@hcworkspace/ecui/'
import {
  ItemRow,
  Item,
  RecalcedChanges,
  ItemUpdate,
  CostItem as CostItemLike,
  WbsItem
} from 'libs/ecui/shared/cost-library/feature/src/lib/item-row';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentHeader} from 'libs/ecui/shared/estimates/feature/src/lib/data/EstimateItem';
import { CostItem as EstimateCostItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/CostItem';
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { nameof } from '@hcworkspace/ecui/utils-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { TextInputRules } from '@hcworkspace/ecui/utils-common';
import { DataEntryMode } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { DataEntryInfo, DataEntryLogic, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogicMode, TrackableChangeUpdate } from '@hcworkspace/ecui/ui-common';
import { Router } from '@angular/router';
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

@Component({
  // Below [] is required as attribute directive for the component to be used as table row, and isn"t in other cases.
  // See https://angular.io/guide/attribute-directives
  // tslint:disable-next-line: component-selector
  selector: 'item-form-item-row',
  templateUrl: './item-form-item-row.component.html',
  styleUrls: ['./item-form-item-row.component.css']
})
export class ItemFormItemRowComponent implements OnChanges, OnDestroy {
  //@Input() set itemRow(value: ItemRow) { this.setItemRow(value); }
  //get itemRow() { return this.getItemRow(); }
  static dataEntryPlaceHolders: { [key: string]: string };

  @Input() itemRow: ItemRow;
  //@Input() systemCostTypes: CostType[];
  @Input() itemColumnInfos: any[];
  @Input() testItemUniqueItemCode: { isUnique: (item: Item, value: string) => boolean };
  @Input() updated$: Observable<ItemUpdate<Item>>;
  @Input() isExpanded: boolean; // in case someone needs this someday
  @Input() isEstimateItem = false; //to format estimate dialog styles
  @Output() fieldChanged = new EventEmitter<{ itemRow: ItemRow, item: Item, trackableChangeUpdate: TrackableChangeUpdate }>();
  @Output() textFieldChanged = new EventEmitter<{ newValue: string, fieldName: string}>();
  @Output() itemRowFieldChanged = new EventEmitter<boolean>()
  //@Output() costItemAdded = new EventEmitter<CostType>();
  //@Output() costItemRemoved = new EventEmitter<CostType>();
  @Output() focusChanged = new EventEmitter<boolean>();
  //@Output() wbsChanged = new EventEmitter<object>();

  //public formulas: {id: string, name: string}[];
  public columnInfos: any[]; //ColumnInfo[];
  //public includeJcc = true;
  public dataEntryLogics: DataEntryLogic[] = [];
  public label: string;
  public iconName: string;
  public logicItemCode: DataEntryLogic;
  private _updatedSubscription: Subscription;
  private itemKeyFieldName: string;
  private unsubscribe = new Subject<void>();
  private translationLanguageChanged: TranslationLanguageChanged;
  private booleanComboBoxEntries = [{ id: false.toString(), name: 'No' }, { id: true.toString(), name: 'Yes' }];

  /*
      // this seems to be subsumed under isExpanded
      get showDetails(): boolean {
          return this.itemRow.showDetails;
      }
      set showDetails(value: boolean) {
          this.itemRow.showDetails = value;
      }

      onExpandCollapseClick() {
          this.showDetails = !this.showDetails;
          this.itemRow.isSelected = true;
      }
      */

  // this is handy also for unit testing
  // Made this static so the container of the list of items can set focus to the right textInput when it needs to
  static generateElementId(itemRow: {id: string}, fieldName: string): string {
    let id = '';
    if (itemRow) {
      id = itemRow.id;
    }

    return 'item:' + id + ':' + fieldName;
  }

  static parseItemIdFromElementId(id: string): string {
    let itemId = "";
    if (id.startsWith("item")) {
      const parts = id.split(":");
      if (parts.length === 3)
        itemId = parts[1];
    }

    return itemId;
  }

  static parseFieldNameFromElementId(id: string): string {
    let fieldName = "";
    if (id.startsWith("item")) {
      const parts = id.split(":");
      if (parts.length === 3)
      fieldName = parts[2];
    }

    return fieldName;
  }

  constructor(public itemService: CostLibraryItemService, private readonly translation: TranslocoService, private readonly _snackbarService: SnackbarService, private router: Router) {
    //, private readonly itemRowService: ItemRowService) {
    this.label = '';
    this.iconName = '';
    // this.itemKeyFieldName = nameof<Item>("code") as string;
    this.columnInfos = [];
    //this.formulas = [];
    //this.irsSub = itemRowService.rowCollapsed.subscribe((data: ItemRow) => this.onRowCollapsed(data));
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  // We are doing our initialization on ngOnChanges rather than ngOnInit because
  // the input to this component can change (the virtual scrolling caches and reuses components)
  ngOnChanges(changes: SimpleChanges) {
    const keys = Object.keys(changes);
    //console.log("ItemFormItemRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
    if (keys.any(key => key === nameof<ItemFormItemRowComponent>('itemColumnInfos')))
      this.columnInfos = this.getColumnInfosForItem();

    if (keys.any(key => key === nameof<ItemFormItemRowComponent>('itemRow'))) 
      this.initFromInputs();

    if (this.item && keys.any(key => key === nameof<ItemFormItemRowComponent>('updated$'))) 
      this.initFromUpdated();
  }

  languageChanged() {
    this.columnInfos.forEach(ci => {
      ci.fieldDisplayName = this.translation.translate('itemsContainer.' + ci.fieldName);
    });

    const trueText = FormatParse.getYesText();
    const falseText = FormatParse.getNoText();
    this.booleanComboBoxEntries = [{ id: false.toString(), name: falseText }, { id: true.toString(), name: trueText }];
  }

  ngOnDestroy() {
    //this.irsSub.unsubscribe();
    this.unsubscribeUpdated();
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.translationLanguageChanged.destroy();
  }

  unsubscribeUpdated() {
    // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in
    if (this._updatedSubscription) {
      this._updatedSubscription.unsubscribe();
      this._updatedSubscription = undefined;
    }
  }

  // Whenever the inputs change, we reload the relevant data.  Because we are using virtual scrolling,
  // it is not enough to do this just on ngInit.  Here we are dealing with an Observable call updated$
  // and we need to handle it specially so we can subscribe and unsubscribe appropriately
  initFromUpdated() {
    this.unsubscribeUpdated();

    if (!this.updated$) return;

    // tslint:disable-next-line: deprecation
    this._updatedSubscription = this.updated$.subscribe(
      update => {
        if (update.item === this.item) {
          this.dataEntryLogics.forEach(logic => {
            const updateAllFields = !update.fieldName;
            let doUpdate = updateAllFields || update.fieldName === logic.dataEntryInfo.fieldName;
            // if a field is in an error state, don't update it if we are doing an  "update all" operation
            if (
              updateAllFields &&
              this.itemRow.errorIds.firstOrDefault(e => e.endsWith(':' + logic.dataEntryInfo.fieldName))
            )
              doUpdate = false;

            if (doUpdate) {
              let value = this.item[logic.dataEntryInfo.fieldName];
              if (logic.dataEntryInfo.dataEntryMode === DataEntryMode.CheckboxComboBox) {
                if (logic.dataEntryInfo.fieldName === ItemFieldNames.costTypes) {
                  const costTypes = this.itemRow.collections.systemCostTypes || [];
                  value = this.costTypeSelectedIds(costTypes);
                } else if (logic.dataEntryInfo.fieldName === ItemFieldNames.wbsTypes) {
                  const wbsTypes = this.itemRow.collections.wbsTypes || [];
                  value = this.wbsTypeSelectedIds(this.itemRow.item);
                }
              } else if (logic.dataEntryInfo.fieldName === FieldPath.nameof<Item>('formulaId')) {
                const formula = this.itemRow.collections.formulas.find(f => f.id === value);
                if (formula) {
                  value = formula.name;
                }
              } else if (logic.dataEntryInfo.fieldName === FieldPath.nameof<Item>('keyQuantityType')) {
                const keyQuantityType = this.itemRow.collections.keyQuantityTypes.find(kqt => kqt.id === value);
                if (keyQuantityType) {
                  value = keyQuantityType.name;
                }
              } else if (logic.dataEntryInfo.dataType === DataType.Boolean) {
                if (!this.isEstimateItem && logic.dataEntryInfo.dataEntryMode === DataEntryMode.CustomCheckBox) {
                  if (value) {
                    logic.isCustomCheckBoxChecked = true;
                  } else {
                    logic.isCustomCheckBoxChecked = false;
                  }
                } else if (this.isEstimateItem && logic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
                  if (value) {
                    logic.comboBoxSelectedId = true.toString();
                  } else {
                    logic.comboBoxSelectedId = false.toString();
                  }
                }
              }

              logic.update(value);
              if (!isNaN(value)) {
                if (logic && logic.textInputLogic) {
                  logic.textInputLogic.errorCode = '';
                }
              }
            }
          });
        }
      },
      error => {
        console.log(error);
      }
    );
  }

  // convenient property via getter
  public get item(): Item {
    return this.itemRow ? this.itemRow.item : undefined;
  }

  // Whenever the inputs change, we reload the relevant data.  Because we are using virtual scrolling,
  // it is not enough to do this just on ngInit.
  initFromInputs() {
    if (!this.itemRow.collections.formulas) 
      this.itemRow.collections.formulas = [];
    
    if (this.item) {
      const entries: DataEntryInfo[] = [];
      if (this.item instanceof CLItem) {
        this.itemKeyFieldName = nameof<Item>('code') as string;
      }
      this.dataEntryLogics.clear();
      //const formatExtras = ":S-:Z+"; // no seps, show 0
      //const formatExtras = ":S+:Z+"; // show seps, show 0
      const formatExtras = ':S+:Z-'; // show seps, show 0
      this.columnInfos.forEach(column => {
        column.fieldDisplayName = this.translation.translate('itemsContainer.' + column.fieldName);
        const entry = new DataEntryInfo(
          column.dataEntryMode,
          column.fieldName,
          column.dataType,
          column.fieldDisplayName,
          column.width,
          column.align,
          column.format + formatExtras,
          column.rules
        );
        entry.required = column.required;
        entries.push(entry);
      });

      entries.forEach(entry => {
        const elementId = ItemFormItemRowComponent.generateElementId(this.itemRow, entry.fieldName);
        let logic: DataEntryLogic;
        
        if (entry.fieldName === ItemFieldNames.costTypes) {
          const costTypes: CostType[] = [];
          if (this.itemRow.collections.systemCostTypes) {
            this.itemRow.collections.systemCostTypes.forEach(ct => {
              if (!ct.isDeleted) {
                costTypes.push(ct);
              } else {
                // Include deleted CT in the CT combo if it's used by the item (and not just its lib)
                const costItemsByCodes = this.itemRow.item.costItemsByCode;
                const costCenters = this.costCentersOrNotArray();
                const key = CostType.composeCostKey(ct, costCenters[0]);
                if (
                  !this.itemRow.isNewlyAdded &&
                  costItemsByCodes[costCenters[0] && costCenters.length > 0 ? key : ct.code] !== undefined
                ) {
                  costTypes.push(ct);
                }
              }
            });
          }

          const checkableItems = costTypes;

          logic = new DataEntryLogic(elementId, undefined, entry, this.valueChanged);
          logic.comboBoxSource = checkableItems;
          logic.checkBoxComboBoxSelectedIds = this.costTypeSelectedIds(costTypes);
        } else if (entry.fieldName === ItemFieldNames.wbsTypes) {
          if (this.itemRow.collections.wbsTypes) {
            logic = new DataEntryLogic(elementId, undefined, entry, this.valueChanged);
            logic.comboBoxSource = this.itemRow.collections.wbsTypes;
            logic.checkBoxComboBoxSelectedIds = this.wbsTypeSelectedIds(this.itemRow.item);
          }
        } else {
          // regular fields
          let value = FieldUtils.getFieldValue(this.item, entry.fieldName);

          if (value === undefined) {
            value = DataTypeUtils.defaultValueFromDataType(entry.dataType);
          }

          // Special handling required for columns that display a field of a linked record of a different type.
          // Here the Item's fieldname is formulaId, but we display, and select, from a list of Formula.names.
          if (entry.fieldName === nameof<Item>("formulaId")) {
            // It is a shame we have to put special case behavior buried in here. Maybe there is somewhere else this could go?
            if (
              this.itemRow.item instanceof EstimateItem &&
              (this.itemRow.item.isAssemblyHeader ||
                this.itemRow.item.isAssemblyFooter ||
                this.itemRow.item.isAssemblyMember)
            ) {
              entry.nonEditable = true;
            }

            value = "";
            if (this.itemRow.collections.formulas && this.itemRow.item.formulaId && this.itemRow.item.formulaId !== "") {
              const formula = this.itemRow.collections.formulas.find(f => f.id === this.itemRow.item.formulaId);
              if (formula) {
                value = formula.name;
              } else {
                this.updateItem(entry.fieldName, value);
              }
            }
          } 

          if (entry.fieldName === nameof<Item>("keyQuantityType")) {
            if (
              this.itemRow.item instanceof EstimateItem &&
              (this.itemRow.item.isAssemblyHeader ||
                this.itemRow.item.isAssemblyFooter ||
                this.itemRow.item.isAssemblyMember)
            ) {
              entry.nonEditable = true;
            }

            value = "";
            if (this.itemRow.collections.keyQuantityTypes && this.itemRow.item.keyQuantityType && this.itemRow.item.keyQuantityType !== "") {
              const keyQuantityType = this.itemRow.collections.keyQuantityTypes.find(f => f.id === this.itemRow.item.keyQuantityType);
              if (keyQuantityType) {
                value = keyQuantityType.name;
              } else {
                this.updateItem(entry.fieldName, value);
              }
            }
          }
          
          // else if (entry.fieldName === nameof<Item>("takeoffUnit")) {
          //   if (this.itemRow.collections.units && this.itemRow.item.takeoffUnit && this.itemRow.item.takeoffUnit !== "") {
          //     //const unit = this.itemRow.collections.units.find(u => u.code === this.itemRow.item.takeoffUnit);
          //     //if (!unit) {
          //       //value = "";
          //      // this.updateItem(entry.fieldName, value);
          //     //}
          //   }
          // } else if (entry.fieldName === nameof<Item>("keyQuantityType")) {
          //   if (this.itemRow.collections.keyQuantityTypes && this.itemRow.item.keyQuantityType && this.itemRow.item.keyQuantityType !== "") {
          //     //const kqt = this.itemRow.collections.keyQuantityTypes.find(kqt => kqt.name === this.itemRow.item.keyQuantityType);
          //     //if (!kqt) {
          //      // value = "";
          //     //  this.updateItem(entry.fieldName, value);
          //    // }
          //   }
          // }

          logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);
          logic.errorStateChanged = this.errorStateChanged;

          if (entry.dataType == DataType.Boolean) {
            if (!this.isEstimateItem && entry.dataEntryMode === DataEntryMode.CustomCheckBox) {
              if (value === true) {
                logic.isCustomCheckBoxChecked = true;
              } else {
                logic.isCustomCheckBoxChecked = false;
              }
            } else if (this.isEstimateItem && entry.dataEntryMode === DataEntryMode.ComboBox) {
              if (value === true) {
                logic.comboBoxSelectedId = true.toString();
              } else {
                logic.comboBoxSelectedId = false.toString();
              }
            }
          }

          if (entry.nonEditable) 
            logic.disabled = true;

          if (entry.fieldName === this.itemKeyFieldName) {
            this.logicItemCode = logic;
            this.logicItemCode.textInputLogic.validatorKey = () => this.validateItemCodeOnKey();
            this.logicItemCode.textInputLogic.validatorBlur = () => this.validateItemCodeOnBlur();

            logic.textInputRestoreFocusOnError = false;
          } else if (entry.fieldName === nameof<Item>('formulaId')) {
            logic.setUpFormulas(this.itemRow.collections.formulas);
          } else if (entry.fieldName === nameof<Item>('takeoffUnit')) {
            logic.setUpUnits(this.itemRow.collections.units);
          } else if (entry.fieldName === nameof<Item>('keyQuantityType')) {
            logic.setUpKeyQuantityTypes(this.itemRow.collections.keyQuantityTypes);
          } else if (this.isEstimateItem && entry.dataType == DataType.Boolean) {
            logic.setUpBooleanFieldComboBox(this.booleanComboBoxEntries);
          }
          //  else if (entry.fieldName.toLowerCase() === nameof<Item>("wbs").toLowerCase()) {
          //     // logic.setUpUnits(this.itemRow.collections.units);
          // }
          /*else if (entry.fieldName === nameof<Item>("description")) {
                                  // Uncomment to compact spaces in description
                                  logic.shouldCompactSpaces = false;
                              }*/
        }

        if (logic) {
          if (logic.textInputLogic && logic.textInputLogic.logicMode === TextInputLogicMode.FloatingPoint)
            logic.textInputLogic.completeEditAfterMillisecondDelay = 750;

          if (this.isEstimateItem) {
            logic.showPlaceHolders = false;
            // we don't have the special header

            // but we still need to do a label fixup, it would appear
            if (entry.fieldDisplayName === 'Code') {
              entry.fieldDisplayName = 'Item Code';
            } else if (entry.fieldDisplayName === 'Cost Types') {
              entry.fieldDisplayName = 'Cost Type';
            }
          } else {
            // there will be a header row that has the labels for these fields
            logic.includeMagicLabel = false;
            logic.alwaysShowLabel = false;
            logic.noBorder = true;
            logic.showPlaceHolders = true;
            logic.isNewItemFunc = () => this.itemRow.isNewRow;
            logic.required = entry.required;
            if (entry.fieldDisplayName) {
              if (entry.fieldDisplayName === 'Code') {
                logic.header = 'Item Code';
              } else if (entry.fieldDisplayName === 'Cost Types') {
                logic.header = 'Cost Type';
              } else {
                logic.header = entry.fieldDisplayName;
              }
            }
          }
          if (ItemFormItemRowComponent.dataEntryPlaceHolders) {
            logic.placeHolder = ItemFormItemRowComponent.dataEntryPlaceHolders[entry.fieldName];
          }
          if (entry.fieldName === nameof<Item>('description')) {
            logic.showPlaceHolders = false;
         }

          this.dataEntryLogics.push(logic);
        }
      });
    }
  }

  private errorStateChanged = (elementId: string, inErrorState: boolean) => {
    const alreadyThere = this.itemRow.errorIds.any(id => id === elementId);
    if (alreadyThere && inErrorState) return;

    if (!alreadyThere && !inErrorState) return;

    if (inErrorState) {
      this.itemRow.errorIds.push(elementId);
    } else {
      this.itemRow.errorIds.remove(elementId);
    }
  };

  // the callback function for handling changes
  protected valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
    //this.itemRowService.changedItemRow = this.itemRow;
    // handle the checkbox combo as the array of ids that it is
    if (fieldName === ItemFieldNames.costTypes) {
      let selectedIds: string[]; // = newValue;
      if (Array.isArray(newValue)) selectedIds = newValue;

      if (selectedIds !== undefined) {
        this.changeSetOfCostsForItem(selectedIds);
      }
      this.itemRowFieldChanged.emit();
    // } else if (fieldName === ItemFieldNames.wbsTypes) {
    //   let selectedIds: string[]; // = newValue;
    //   if (Array.isArray(newValue)) selectedIds = newValue;
    //   console.log('selected ids');
    //   console.log(selectedIds);
    //   if (selectedIds !== undefined) {
    //     this.changeSetOfWbsForItem(selectedIds);
    //   }
    } else {
      // regular fields
      let oldValue = FieldUtils.getFieldValue(this.item, fieldName);

      if (oldValue === undefined) {
        oldValue = DataTypeUtils.defaultValueFromDataType(dataType);
      }

      // the item key field should get trimmed
      if (fieldName === this.itemKeyFieldName && typeof newValue === 'string') {
        newValue = newValue.trim();
      }

      // Special handling required for columns that display a field of a linked record of a different type.
      // Here the Item's fieldname is formulaId, but we display, and select, from a list of FormulaDto.names.
      if (fieldName === nameof<Item>('formulaId')) {
        // in this case, the formula object is passed in newValue
        // for updating, newValue must be the actual field value: the id of the formula
        if (typeof newValue === 'string') {
          const formulae = this.itemRow.collections.formulas.find(f => f.name.trim() === newValue.trim());
          const formulaId = formulae !== undefined ? formulae.id : '';
          newValue = formulaId;
        } else {
          newValue = newValue !== '' ? (newValue as Formula).id : newValue;
        }
      } else if (fieldName === nameof<Item>("keyQuantityType")) {
        // in this case, the formula object is passed in newValue
        // for updating, newValue must be the actual field value: the id of the formula
        if (typeof newValue === 'string') {
          const kqt = this.itemRow.collections.keyQuantityTypes.find(kqt => kqt.name.trim() === newValue.trim());
          newValue = kqt !== undefined ? kqt.id : "";
        } else {
          newValue = newValue !== '' ? (newValue as KeyQuantityType).id : newValue;
        }
      }

      const applyChange = oldValue !== newValue;

      if (applyChange) {
        this.itemRowFieldChanged.emit();
        if (this.item instanceof CLItem) {
          // if we have an undefined key for the item and we enter the key field, we create the record
          if (fieldName === this.itemKeyFieldName && this.item[this.itemKeyFieldName] === undefined) {
            this.addItem(this.itemKeyFieldName, newValue);
          } else {
            this.updateItem(fieldName, newValue);
            this.textFieldChanged.emit({newValue: newValue,fieldName: fieldName});
          }
        } else {
          this.item[fieldName] = newValue;

          const estimateItem = this.item as EstimateItem;
          const trackableChangeUpdate = EstimateItem.recalcOnFieldChange(estimateItem, fieldName, oldValue, newValue);

          Object.keys(trackableChangeUpdate.toValues).forEach(itemKey => {
            if (itemKey === EstimateItem.nameof('costItemsByCode') || itemKey === EstimateItem.nameof('costs')) {
              Object.keys(estimateItem.costItemsByCode).forEach(costKey => {
                const costItem = estimateItem.costItemsByCode[costKey];
                const changesToThisCostItem = trackableChangeUpdate.toValues[itemKey][costKey];
                if (costItem && changesToThisCostItem) {
                  const recalcedCostItemChanges = new RecalcedChanges();
                  recalcedCostItemChanges.fieldName = ''; // we changed an item-level field, not a costItem level field, so send blank
                  recalcedCostItemChanges.values = changesToThisCostItem;
                  this.itemRow.costItemUpdated(costItem, recalcedCostItemChanges);
                }
              });
            } else {
              this.itemRow.itemUpdated(itemKey);
            }
          });
          //this.emitFieldChanged(fieldName, newValue, oldValue);
        }
      }
    }
  };

  // This only happen for cost library items
  private addItem(itemKeyFieldName: string, itemKeyValue: string) {
    if (!(this.item instanceof CLItem)) return;

    const values = {};
    values[itemKeyFieldName] = itemKeyValue;

    // we need to consider that the user might have done a "duplicate" on an existing item, in which case
    // the item might be completely populated and it is just waiting for the user to enter the key field to
    // trigger adding to the db

    // gather up any assigned costs
    // gather up any assigned costs
    const costs: { [costTypeCode: string]: CostDto } = {};
    const costCenters = this.costCentersOrNotArray();
    const item = this.itemRow.item;
    this.itemRow.collections.systemCostTypes.forEach(costType => {
      costCenters.forEach(costCenter => {
        const key = CostType.composeCostKey(costType, costCenter);
        //const costsObject = this.itemRow.wbs();
        const existing = item.costItemsByCode[key] as CostLibraryCostItem;
        if (existing) 
          costs[key] = existing.toDto();
      });
    });

    values[nameof<ItemDto>('costs')] = costs;

    // gather up any assigned wbs ids
    if (this.itemRow.item['wbses'] && this.itemRow.item['wbses'] != undefined) {
      let wbsItemIds: { [wbsTypeCode: string]: string } = {};
      Object.keys(this.itemRow.item['wbses']).forEach(wbsTypeCode => {
        const wbsItem = this.itemRow.item['wbses'][wbsTypeCode];
        wbsItemIds = { ...wbsItemIds, [wbsItem.wbsType.code]: wbsItem.id };
      });
      values[nameof<ItemDto>('workBreakDownIds')] = wbsItemIds;
    }

    // copy over any non-default basic types (we include Date here, default or not)
    Object.keys(this.item).forEach(key => {
      const value = this.item[key];
      const typeOfValue = typeof value;
      if (
        (typeOfValue === 'string' && value !== '') ||
        (typeOfValue === 'number' && value !== 0) ||
        (typeOfValue === 'boolean' && value !== false) ||
        value instanceof Date
      )
        values[key] = value;
    });

    if (this.itemService) {
      // do the create
      this.itemService
        .add(values)
        .pipe(takeUntil(this.unsubscribe))
        // tslint:disable-next-line: deprecation
        .subscribe(
          itemReturned => {
            const idFieldName = nameof<Item>('id');
            const imageFieldName = nameof<Item>('imageId');
            this.item[itemKeyFieldName] = itemKeyValue;
            this.item.id = itemReturned[idFieldName];
            //console.log("itemService add succeeded: " + JSON.stringify(this.item));

            // Emit id before code
            // items-container will handle this for new and duplicate
            this.emitFieldChanged(idFieldName, this.item.id);
            // Send added item to others (IRC and CL)
            this.emitFieldChanged(itemKeyFieldName, itemKeyValue);
            
            // Tell the other (collapsed) row about it
            //this.itemRowService.rowCreated.emit(this.item);
            this.itemRow.itemUpdated(itemKeyFieldName);
            this.itemRow.itemUpdated(idFieldName);
            if (itemReturned[imageFieldName]) {
              this.item.imageId = itemReturned[imageFieldName];
              this.emitFieldChanged(imageFieldName, this.item.imageId);
              this.itemRow.itemUpdated(imageFieldName);
            }
            // Since focus may be given to other input when Description is still disabled, so give it time and then focus
            /* DVR: Changed TextInputs to readOnly rather than disabled, removes the issue this code below solves
                            setTimeout(() => {
                                // Data entries are created when item's ID is unknown
                                const input = document.getElementById("item::description") as HTMLInputElement;
                                if (input){
                                    input.focus();
                                }
                            }, 250);
                            */
          },
          error => {
            // TODO: show error state
            console.log('itemService add failed: ' + error);
            if (error) {
              this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } }); 
              this.showSnackbar(
                this.translation.translate('errorMessageForServiceFailures.creatingItem'),
                SnackbarEntryMessageType.Error,
                SnackbarEntryActionType.None
              );
            }
          }
        );
    }
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
    this._snackbarService.show("Assemblies", messageType, message, actionType);
  }

  private updateItem(fieldName: string, newValue: any) {
    const oldValue = this.item[fieldName];
    let itemId: string;
    if (this.item instanceof CLItem) {
      itemId = this.item.id;
    }
    else if (this.item instanceof EstimateItem) {
      if (this.item.costLibraryItemId && this.item.costLibraryItemId !== '') {
        itemId = this.item.costLibraryItemId;
      } else {
        // Bail out for EstimateItem w/ invalid CL item id
        return;
      }
    }

    const patch = new JsonPatch();
    // replace works for existing ones, use add for new ones
    patch.replace(fieldName, newValue);
    if (this.itemService) {
      // tslint:disable-next-line: deprecation
      this.itemService.update(itemId, patch).subscribe(
        () => {
          //console.log("itemService patch succeeded: " + JSON.stringify(patch));
          this.item[fieldName] = newValue;

          if (fieldName === nameof<Item>('code')) {
            // Send updated code to CL, which will update filter
            // Requires fieldName and oldValue
            this.emitFieldChanged(fieldName, newValue, oldValue);
          } else {
            // Also send others to CL for last modified
            this.emitFieldChanged(fieldName);
          }
          this.itemRow.itemUpdated(fieldName);
        },
        error => {
          // TODO: show error state
          // console.log('itemService patch failed: ', error);
          // console.log('     Patch data: ' + JSON.stringify(patch));
          if (error) {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.updatingItem'),
              SnackbarEntryMessageType.Error,
              SnackbarEntryActionType.None
            );
          }
        }
      );
    }
  }

  private emitFieldChanged(fieldName: string, newValue?: any, oldValue?: any) {
    const trackableChangeUpdate = new TrackableChangeUpdate(this.itemRow.id, this.item.id, this.itemRow.typeId, fieldName);
    if (arguments.length > 1)
        trackableChangeUpdate.addFieldChange(fieldName, oldValue, newValue);
        
    // const values = {};
    // // Required
    // values['fieldName'] = fieldName;
    // // Optional
    // if (newValue) {
    //   values[fieldName] = newValue;
    // }
    // if (oldValue) {
    //   values['oldValue'] = oldValue;
    // }

    this.fieldChanged.emit({ itemRow: this.itemRow, item: this.item, trackableChangeUpdate: trackableChangeUpdate });
  }

  private getColumnInfosForItem(): any[] {
    //ColumnInfo[] {
    // tslint:disable-next-line: no-use-before-declare
    return ItemFormRowColumns.getColumnInfo(this.itemRow);

    // TODO: get these from somewhere else
    /*
            if ( ! this.itemColumnInfos)
                return columnInfosDefaults;

            const columnInfosSubSet = [];
            this.itemColumnInfos.forEach(ici => {
                const match = columnInfosDefaults.firstOrDefault(ci => ci.fieldName === ici.fieldName);
                if (match) {
                    const copy = {fieldDisplayName: match.fieldDisplayName, width: match.width};
                    Object.assign(copy, match);
                    if (ici.fieldDisplayName != undefined)
                        copy.fieldDisplayName = ici.fieldDisplayName;
                    if (ici.width != undefined && typeof ici.width === "number")
                        copy.width = ici.width;

                    columnInfosSubSet.push(copy);
                }
            })

            return columnInfosSubSet;
            */
  }

  onFocus() {
    this.focusChanged.emit(true);
  }

  onFocusOut() {
    this.focusChanged.emit(false);
  }

  validateItemCodeOnKey(): boolean {
    const textInputLogicItemCode = this.logicItemCode.textInputLogic;
    let itemKey = textInputLogicItemCode.value;
    let errorCode = '';
    let errorArgs = {};

    if (itemKey) itemKey = itemKey.trim();

    if (itemKey && !itemKey.isControlCharacterFree()) {
      errorCode = 'fieldMustBeCtrlCharFree';
    }

    if (!errorCode) {
      const maxLength = ItemDto.constraints.code.maxLength;

      if (maxLength !== undefined && itemKey.length > maxLength) {
        errorCode = 'fieldMustBeFewerChars';
        errorArgs = { maxLength: maxLength };
      }
    }

    if (textInputLogicItemCode) {
      if (this.errorStateChanged) {
        if ((textInputLogicItemCode.errorCode === '') !== (errorCode === ''))
          this.errorStateChanged(this.logicItemCode.id, errorCode !== '');
      }

      textInputLogicItemCode.errorCode = errorCode;
      textInputLogicItemCode.errorArgs = errorArgs;
    }
    return errorCode === '';
  }

  validateItemCodeOnBlur(): boolean {
    let errorCode = '';
    let errorArgs = {};
    const textInputLogicItemCode = this.logicItemCode.textInputLogic;
    let itemKey = textInputLogicItemCode.value;

    if (itemKey) itemKey = itemKey.trim();

    if (!itemKey) {
      errorCode = 'fieldIsRequired';
    } else {
      if (!this.logicItemCode.textInputLogic.hasChanges) return;

      if (itemKey && !itemKey.isControlCharacterFree()) {
        errorCode = 'fieldMustBeCtrlCharFree';
      } else {
        const maxLength = ItemDto.constraints.code.maxLength;
        const minLength = ItemDto.constraints.code.minLength;

        if (itemKey.length > maxLength) {
          errorCode = 'fieldMustBeFewerChars';
          errorArgs = { maxLength: maxLength };
        } else if (minLength !== undefined && itemKey.length < minLength) {
          errorCode = 'fieldMustBeMoreChars';
          errorArgs = { minLength: minLength };
        } else if (this.testItemUniqueItemCode !== undefined) {
          // check if key field is in use by another
          //const isUnique = this.testItemUniqueItemCode.isUnique(this.itemRow.item, itemKey);
          //const duplicateKeyError = !isUnique;

          // DVR: for now we are not testing for uniquness (MEPTW-1907)
          const duplicateKeyError = false;
          if (duplicateKeyError) {
            //const fieldInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName == this.itemKeyFieldName);
            //const fieldDisplayName = fieldInfo ? fieldInfo.fieldDisplayName : this.itemKeyFieldName;

            errorCode = 'itemCodeAlreadyExists';
            //errorArgs = { fieldDisplayName: fieldDisplayName, assetType: "Cost Library Item" };
          }
        }
      }
    }

    if (textInputLogicItemCode) {
      if (this.errorStateChanged) {
        if ((textInputLogicItemCode.errorCode === '') !== (errorCode === ''))
          this.errorStateChanged(this.logicItemCode.id, errorCode !== '');
      }

      textInputLogicItemCode.errorCode = errorCode;
      textInputLogicItemCode.errorArgs = errorArgs;
    }
    return errorCode === '';
  }

  costTypeSelectedIds(costTypes: CostType[]): string[] {
    const usedCostTypeIds: string[] = [];
    const selectedIds: string[] = [];

    if (!costTypes) 
      return selectedIds;

    const item = this.itemRow.item;
    //const costs = this.itemRow.wbs();
    if (item.costItemsByCode) {
      Object.keys(item.costItemsByCode).forEach(key => {
        const ci = item.costItemsByCode[key];
        if (ci.costType && ci.costType.id)
          // && ! ci.isDeleted)
          usedCostTypeIds.push(ci.costType.id);
      });
    }

    // this.itemRow.costItems.forEach(ci => {
    //     if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
    //         usedCostTypeIds.push(ci.costType.id);
    // });

    if (costTypes) {
      costTypes.forEach(ct => {
        const inUse = usedCostTypeIds.firstOrDefault(ctUsedId => ct.id === ctUsedId);
        if (inUse) selectedIds.push(ct.id);
      });
    }

    return selectedIds;
  }

  /* too much type strangeness and bad names here
    "wbs" has no type.  It is actually an "Item"
    "estimateWbsTypes" is actually an array of WbsItems
    "indexes" is not an array of index, it is an array of id
    "(estimateWbsTypes as unknown) as any[]" is quite ugly, and should not use "any"!
    "x" is a bad variable name - we have no idea what it is
  wbsTypeSelectedIds(wbs): string[] {  
    const selectedIds: string[] = [];
    const indexes: string[] = [];  
    const estimateWbsTypes = wbs.wbsItems.getAll(); 
    //estimateWbsTypes = estimateWbsTypes.filter(x => x.name != "(unassigned)");

    const hierWbses = (estimateWbsTypes as unknown) as any[];
    hierWbses.filter(x => {  
      if (x.parent === undefined) {
        if (x.name !== undefined) {
          indexes.push(x.wbsType.wbsHierarchy.id);
        }
      }
    });

    indexes.forEach(i => {
      const inUse = this.itemRow.collections.wbsTypes.firstOrDefault(item => i === item.id);
      if (inUse) selectedIds.push(inUse.id);
    });

    return selectedIds;
  }
*/

  wbsTypeSelectedIds(item: Item): string[] {
    const selectedIds: string[] = [];
    const ids: string[] = [];
    const estimateWbsItems = (item.wbsItemsByCode ? Object.values(item.wbsItemsByCode) : [])  as WbsItem[];

    const hierWbses = estimateWbsItems;
    hierWbses.filter(wbsItem => {
      if (wbsItem.parentWbsItem === undefined) {
        if (wbsItem.name !== undefined) {
          ids.push(wbsItem.wbsType.wbsHierarchy.id);
        }
      }
    });

    ids.forEach(id => {
      const inUse = this.itemRow.collections.wbsTypes.firstOrDefault(wbsType => id === wbsType.id);
      if (inUse) 
        selectedIds.push(inUse.id);
    });

    return selectedIds;
  }

  // the list of CostType Ids has changed, apply the change
  changeSetOfCostsForItem(selectedIds: string[]): void {
    const costTypes = this.itemRow.collections.systemCostTypes;
    const costTypesToAdd: CostType[] = [];
    const costTypesToRemove: CostType[] = [];
    const costTypesInUse: CostType[] = [];

    // figure out which types are in use already
    const costs = this.itemRow.item.costItemsByCode;
    Object.keys(costs).forEach(costItemKey => {
      const ci = costs[costItemKey];
      const costType = costTypes.firstOrDefault(ct => ct.id === ci.costType.id);
      if (!costTypesInUse.includes(costType)) 
        costTypesInUse.push(costType);
    });

    // figure out which types are in the new list
    // Changed to costTypes from allCostTypes
    // TODO: Find out where allCostTypes comes from
    const costTypesInSelectedList = costTypes.filter(costType => selectedIds.any(id => id === costType.id));

    // now find the ones to add and the ones to remove
    costTypes.forEach(costType => {
      if (!costTypesInUse.includes(costType) && costTypesInSelectedList.includes(costType))
        costTypesToAdd.push(costType);

      if (costTypesInUse.includes(costType) && !costTypesInSelectedList.includes(costType))
        costTypesToRemove.push(costType);
    });

    costTypesToAdd.forEach(costType => {
      this.costItemAdd(costType);
      // emit the results of the adds in case anyone is interested
      //if (this.costItemAdded)
      //    this.costItemAdded.emit(costType);
    });

    // TODO: add warning?
    costTypesToRemove.forEach(costType => {
      this.costItemRemove(costType);
      // emit the results of the adds in case anyone is interested
      //if (this.costItemRemoved)
      //    this.costItemRemoved.emit(costType);
    });

    if (this.item instanceof EstimateItem) {
      const item = this.item as EstimateItem;
      item.recalcGrandTotalAndUnitCost(item.isAssemblyHeaderOrFooter);
    }
  }

  // changeSetOfWbsForItem(selectedIds: string[]): void {
  //   const wbsTypes = this.itemRow.collections.wbsTypes;
  //   const wbsTypesToAdd: string[] = [];
  //   const wbsTypesToRemove: string[] = [];
  //   const wbsTypesInUse: string[] = [];

  //   // figure out which types are in use already
  //   //const wbsItemsObject = this.itemRow.getWbsItemsObject();
  //   const item = this.itemRow.item;
  //   if (item && item.wbsItemsByCode) {
  //     Object.keys(item.wbsItemsByCode).forEach(key => {
  //       const wbsItem = item.wbsItemsByCode[key] as WbsItem;
  //       const wbsHierarchy = wbsItem.wbsType.wbsHierarchy;
  //       const wbsType = wbsTypes.firstOrDefault(ct => wbsHierarchy && ct.id === wbsHierarchy.id);
  //       if (!wbsTypesInUse.includes(wbsType.id)) wbsTypesInUse.push(wbsType.id);
  //     });
  //   }    

  //   // figure out which types are in the new list
  //   // Changed to costTypes from allCostTypes
  //   // TODO: Find out where allCostTypes comes from
  //   const wbsTypesInSelectedList = wbsTypes.filter(wbsType => selectedIds.any(id => id === wbsType.id));

  //   // now find the ones to add and the ones to remove
  //   wbsTypes.forEach(wbsType => {
  //     if (!wbsTypesInUse.includes(wbsType.id) && wbsTypesInSelectedList.includes(wbsType))
  //       wbsTypesToAdd.push(wbsType.id);

  //     if (wbsTypesInUse.includes(wbsType.id) && !wbsTypesInSelectedList.includes(wbsType))
  //       wbsTypesToRemove.push(wbsType.id);
  //   });
  //   let wbsIds: { [wbsTypeCode: string]: string } = {};
  //   if (wbsTypesToAdd) {
  //     wbsTypesToAdd.forEach(x => {
  //       const wbsTypeCode = this.itemRow.collections.wbsTypes.firstOrDefault(item => item.id === x).code;
  //       wbsIds = { ...wbsIds, [wbsTypeCode]: x };
  //     });
  //   }
  //   const wbsChanges = { wbsAdded: wbsIds, wbsRemoved: wbsTypesToRemove };
  //   this.wbsChanged.emit(wbsChanges);
  // }

  costItemAdd(costType: CostType) {
    const costCenters = this.costCentersOrNotArray();
    if (!(this.itemRow.item instanceof CLItem)) this.updateOnCostItemAdd(costType, costCenters);
    else if (!this.itemService) {
      this.updateOnCostItemAdd(costType, costCenters);
    } else {
      // send all the updates in one go.  The service should return success when it has saved everything successfully
      const patch = new JsonPatch();
      costCenters.forEach(costCenter => {
        // the service expects a dotted path to the fields that have changed
        const costPath = CostType.composeCostPath(costType, costCenter);
        const costs = {};
        if (costType) costs[nameof<CostDto>('costTypeId')] = costType.id;

        if (costCenter) costs[nameof<CostDto>('costCenterId')] = costCenter.id;

        patch.add(costPath, costs);
      });

      // tslint:disable-next-line: deprecation
      this.itemService.update(this.item.id, patch).subscribe(
        () => {
          //console.log("itemService patch succeeded: " + JSON.stringify(patch));
          this.updateOnCostItemAdd(costType, costCenters);
        },
        error => {
          // TODO: show error state
          // console.log('itemService patch failed: ' + error);
          // console.log('     Patch data: ' + JSON.stringify(patch));
          if (error) {
            this.router.navigate([localStorage.getItem('selectedFeature')], { queryParams: { isNotFound: true } });
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.updatingItem'),
              SnackbarEntryMessageType.Error,
              SnackbarEntryActionType.None
            );
          }
        }
      );
    }
  }

  updateOnCostItemAdd(costType: CostType, costCenters: CostCenter[]) {
    let isGroupRow = false;
    costCenters.forEach(costCenter => {
      let costItem: CostItemLike;
      let takeoffQuantityAdjusted = 0;
      if (this.item instanceof CLItem) {
        costItem = new CostLibraryCostItem();
        costItem.unitCost = 0;
      }
      else if (this.item instanceof EstimateItem) {
        costItem = new EstimateCostItem(this.item.estimate, '');
        takeoffQuantityAdjusted = this.item.takeoffQuantityAdjusted;
        isGroupRow = this.item instanceof EstimateItemGroupRow  || this.item instanceof EstimateItemParentHeader;
      }
      

      costItem.costType = costType;
      if (costItem instanceof CostLibraryCostItem) 
        costItem.costCenter = costCenter;
      else if (costItem instanceof EstimateCostItem)  
        costItem.initializeFromCostType(isGroupRow, takeoffQuantityAdjusted);

      const costKey = CostType.composeCostKey(costType, costCenter);
      const item = this.itemRow.item;
      if (item)
        item.costItemsByCode[costKey] = costItem;
    });

    this.itemRow.loadItemRowCostItems();
    this.itemRow.itemUpdated(ItemFieldNames.costTypes);
    // Send it to CL for last modified
    this.emitFieldChanged(ItemFieldNames.costTypes);
  }

  costItemRemove(costType: CostType) {
    const costCenters = this.costCentersOrNotArray();

    if (!(this.itemRow.item instanceof CLItem)) {
      this.updateForRemove(costType, costCenters);
    } else if (!this.itemService) {
      this.updateForRemove(costType, costCenters);
    } else {
      const patch = new JsonPatch();
      costCenters.forEach(costCenter => {
        const costPath = CostType.composeCostPath(costType, costCenter);
        const replaceWithEmptyInsteadOfRemove = true;
        if (replaceWithEmptyInsteadOfRemove) {
          const costItem = {};
          costItem[nameof<CostDto>('costTypeId')] = '';

          patch.replace(costPath, costItem);
        } else {
          patch.remove(costPath);
        }
      });

      // tslint:disable-next-line: deprecation
      this.itemService.update(this.item.id, patch).subscribe(
        () => {
          //console.log("itemService patch succeeded: " + JSON.stringify(patch));
          this.updateForRemove(costType, costCenters);
        },
        error => {
          // TODO: show error state
          // console.log('itemService patch failed: ' + error);
          // console.log('     Patch data: ' + JSON.stringify(patch));
          if (error) {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.updatingItem'),
              SnackbarEntryMessageType.Error,
              SnackbarEntryActionType.None
            );
          }
        }
      );
    }
  }

  updateForRemove(costType: CostType, costCenters: CostCenter[]) {
    costCenters.forEach(costCenter => {
      const costKey = CostType.composeCostKey(costType, costCenter);
      this.itemRow.deleteFromCostItemsObject(costKey);
    });

    this.itemRow.loadItemRowCostItems();
    this.itemRow.itemUpdated();
    // Send it to CL for last modified
    this.emitFieldChanged(ItemFieldNames.costTypes);
  }

  costCentersOrNotArray() {
    let costCenters = this.itemRow.collections.costCenters;

    if (!this.itemRow.collections.costCenters || this.itemRow.collections.costCenters.length === 0)
      costCenters = [undefined];

    return costCenters;
  }

  //use this if formulas are combo box instead of autocomplete
  // setupFormulaLogic(formulaLogic: DataEntryLogic) {
  //     if (formulaLogic && formulaLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
  //         formulaLogic.comboBoxSelectedId = this.item.formulaId;
  //         formulaLogic.comboBoxSource = this.itemRow.collections.formulas;
  //         formulaLogic.disabled = false;
  //     }
  // }

  // TODO: move this elsewhere
  defaultValueFromDataType(dataType: DataType): any {
    let result: any = '';

    if (dataType === DataType.Number) {
      result = 0;
    } else if (dataType === DataType.Boolean) {
      result = false;
    } else if (dataType === DataType.Object) {
      result = undefined;
    }

    return result;
  }
  /*
      private irsSub: Subscription;

      private onRowCollapsed(itemRow: ItemRow) {
          if (itemRow && this.itemRow && itemRow === this.itemRow){
              this.initFromInputs();
              this.itemRowService.clearCollapsedRow();
          }
      }
  */
}

interface ColumnInfo {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  align: string;
  width: string;
  format: string;
  dataEntryMode: DataEntryMode;
  rules?: TextInputRules;
  required?: boolean;
}

class ItemFormRowColumns {
  // Must match ItemsContainerComponent"s column widths!
  static columnInfosDefaults: ColumnInfo[] = [
    //{ fieldDisplayName: "id", fieldName: "id", dataType: DataType.String, format: "", align: "left", width: "150", dataEntryMode: DataEntryMode.TextInput },
    {
      fieldDisplayName: 'Code',
      fieldName: FieldPath.nameof<Item>('code'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '12%',
      dataEntryMode: DataEntryMode.TextInput,
      rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength),
      required: true
    }, //150
    {
      fieldDisplayName: 'Description',
      fieldName: FieldPath.nameof<Item>('description'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '30%',
      dataEntryMode: DataEntryMode.TextInput,
      rules: new TextInputRules(ItemDto.constraints.description.minLength, ItemDto.constraints.description.maxLength)
    }, //500
    {
      fieldDisplayName: 'Unit',
      fieldName: FieldPath.nameof<Item>('takeoffUnit'),
      dataType: DataType.String,
      format: '',
      align: 'center',
      width: '8%',
      dataEntryMode: DataEntryMode.AutoComplete,
      rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength)
    },
    {
      fieldDisplayName: 'Key Quantity Type',
      fieldName: FieldPath.nameof<Item>('keyQuantityType'),
      dataType: DataType.String,
      format: '',
      align: 'center',
      width: '12%',
      dataEntryMode: DataEntryMode.AutoComplete,
      rules: new TextInputRules(ItemDto.constraints.keyQuantityType.minLength, ItemDto.constraints.keyQuantityType.maxLength)
    },
    {
      fieldDisplayName: 'Formula',
      fieldName: FieldPath.nameof<Item>('formulaId'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '12%',
      dataEntryMode: DataEntryMode.AutoComplete
    }, //250
    {
      fieldDisplayName: 'Taxable',
      fieldName: FieldPath.nameof<Item>('isTaxable'),
      dataType: DataType.Boolean,
      format: '',
      align: 'center',
      width: '8%',
      dataEntryMode: DataEntryMode.CustomCheckBox
    },
    /* will use the "costTypes" as  fieldname for costTypes, it is not a real field on the estimateItem */
    {
      fieldDisplayName: 'Cost Types',
      fieldName: ItemFieldNames.costTypes,
      dataType: DataType.Object,
      format: '',
      align: 'left',
      width: '18%',
      dataEntryMode: DataEntryMode.CheckboxComboBox
    }
  ];

  static columnInfosEstimateDefaults: ColumnInfo[] = [
    {
      fieldDisplayName: 'Code',
      fieldName: FieldPath.nameof<EstimateItem>('code'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '12%',
      dataEntryMode: DataEntryMode.TextInput,
      rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength),
      required: true
    }, //150
    {
      fieldDisplayName: 'Description',
      fieldName: FieldPath.nameof<EstimateItem>('description'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '32%',
      dataEntryMode: DataEntryMode.TextInput,
      rules: new TextInputRules(ItemDto.constraints.description.minLength, ItemDto.constraints.description.maxLength)
    }, //500
    {
      fieldDisplayName: 'Takeoff Quantity',
      fieldName: FieldPath.nameof<EstimateItem>('takeoffQuantity'),
      dataType: DataType.Number,
      format: 'V8',
      align: 'left',
      width: '15%',
      dataEntryMode: DataEntryMode.TextInput
    },
    {
      fieldDisplayName: 'Multiplier',
      fieldName: FieldPath.nameof<EstimateItem>('takeoffQuantityMultiplier'),
      dataType: DataType.Number,
      format: 'V8',
      align: 'left',
      width: '12%',
      dataEntryMode: DataEntryMode.TextInput
    },
    {
      fieldDisplayName: 'Adjusted Quantity',
      fieldName: FieldPath.nameof<EstimateItem>('takeoffQuantityAdjusted'),
      dataType: DataType.Number,
      format: 'V8',
      align: 'left',
      width: '16%',
      dataEntryMode: DataEntryMode.TextInput
    },
    {
      fieldDisplayName: 'Taxable',
      fieldName: FieldPath.nameof<EstimateItem>('isTaxable'),
      dataType: DataType.Boolean,
      format: '',
      align: 'center',
      width: '10%',
      dataEntryMode: DataEntryMode.ComboBox
    },
    {
      fieldDisplayName: 'Unit',
      fieldName: FieldPath.nameof<EstimateItem>('takeoffUnit'),
      dataType: DataType.String,
      format: '',
      align: 'center',
      width: '12%',
      dataEntryMode: DataEntryMode.AutoComplete,
      rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength)
    },
    {
      fieldDisplayName: 'Key Quantity Type',
      fieldName: FieldPath.nameof<EstimateItem>('keyQuantityType'),
      dataType: DataType.String,
      format: '',
      align: 'center',
      width: '12%',
      dataEntryMode: DataEntryMode.AutoComplete,
      rules: new TextInputRules(ItemDto.constraints.keyQuantityType.minLength, ItemDto.constraints.keyQuantityType.maxLength)
    },
    {
      fieldDisplayName: 'Formula',
      fieldName: FieldPath.nameof<EstimateItem>('formulaId'),
      dataType: DataType.String,
      format: '',
      align: 'left',
      width: '19%',
      dataEntryMode: DataEntryMode.AutoComplete
    }, //250
    /* will use the "costTypes" as  fieldname for costTypes, it is not a real field on the estimateItem */
    {
      fieldDisplayName: 'Cost Types',
      fieldName: ItemFieldNames.costTypes,
      dataType: DataType.Object,
      format: '',
      align: 'left',
      width: '19%',
      dataEntryMode: DataEntryMode.CheckboxComboBox
    }
    // {
    //   fieldDisplayName: 'WBS',
    //   fieldName: ItemFieldNames.wbsTypes,
    //   dataType: DataType.Object,
    //   format: '',
    //   align: 'left',
    //   width: '19%',
    //   dataEntryMode: DataEntryMode.CheckboxComboBox
    // }
  ];

  //static columnInfos: Map<string, object>;
  static getColumnInfo(itemRow: ItemRow): ColumnInfo[] {
    let columnInfo: ColumnInfo[] = []; 

    //if ( ! this.itemColumnInfos)
    if (itemRow.item instanceof CLItem) {
      columnInfo = ItemFormRowColumns.columnInfosDefaults;
    } else {
      columnInfo = ItemFormRowColumns.columnInfosEstimateDefaults;
    }

    if ( ! itemRow.collections.keyQuantityTypes || itemRow.collections.keyQuantityTypes.length === 0) {
      columnInfo = columnInfo.filter(ci => ci.fieldName !== FieldPath.nameof<Item>("keyQuantityType"));
    }

    return columnInfo;
  }
}

