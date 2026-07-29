import { Subject, Subscription } from 'rxjs';
import { Estimate } from './estimate';
import {
  EstimateItem,
  EstimateItemGroupRow,
  EstimateItemParentFooter,
  EstimateItemParentHeader,
} from './estimate-item';
import { EstimatingEntity } from './estimating-entity';
import { CostItem } from './cost-item';
import { TotalsPageEngine } from './TotalsPageEngine';
import { EstimateComponent } from '../components/estimate/estimate.component';
import { EstimateDataAccess } from '../services/estimate-data-access';
import { ManageTotalsPageItemComponent } from '../components/estimate/manage-totalspageitem/manage-totalspageitem.component';
import {
  AddSubtractZero,
  CssStyleOverride,
  GroupRowFactory,
  UndoableViewRecManager,
  ViewRecManager,
  ViewState,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import {
  TrackableChangeUpdate,
  UndoRedoStack,
  TrackableChangeDeleteRecord,
  RepositoryById,
  TrackableChange,
  TrackableChangeAddRecord,
  ConditionUtils,
  FieldUtils,
  FormatParse,
} from '@hcworkspace/ecui/utils-common';
import { ViewRec, ViewRecParent, ViewGroupRec, ViewRecGroupType, ViewRow } from '@hcworkspace/ecui/ui-common';
import {
  DataType,
  ValueToText,
  ChangeType,
  UndoableChangeField,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
} from '@hcworkspace/ecui/utils-common-model';
import { FieldPath, FormatValue } from '@hcworkspace/ecui/utils-common';
import { TypeId } from './TypeId';
import { TotalsPageRowItem, TotalsPageRowItemType } from './totals-page-row-item';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { TotalsPageItem, TotalsPageItemType } from './totalspageitem';
import { WbsItem } from './WbsItem';
import { TranslocoService } from '@jsverse/transloco';
import { SpreadsheetComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateInfoComponent } from '../components/estimate/estimate-info/estimate-info.component';
import { Pass } from '../data/pass';
import {
  PassesChange,
  TakeoffCalculatorService,
  TakeoffCalculatorMessageKey,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';

export class EstimateViewRecManager implements UndoableViewRecManager {
  public fieldValueGetter: (dataItem: object, fieldName: string) => any;
  public fieldValueSetter: (dataItem: object, fieldName: string, value: any) => any;
  public fieldValueCopier: (dataItemDst: object, dataItemSrc: object, fieldName: string) => any;

  public fieldValueFormatter: (
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    format: string,
    valueToTextMap: ValueToText[] | undefined
  ) => string;

  public fieldValueStyler: (row: ViewRow, value: any, fieldName: string, dataType: DataType) => CssStyleOverride;
  public fieldChangeCheckerRequiresRetotal: (dataItem: object, fieldName: string) => boolean;
  public fieldChangeCheckerAllowed: (dataItem: object, fieldName: string, changeMethod: ChangeMethod) => boolean;
  public recordTypeIdGetter: (dataItem: object) => string;
  public recordDeleteCheckerAllowed: (dataItem: object, changeMethod: ChangeMethod) => boolean;
  public orderOverride: (dataItem: object, fieldName: string, dataType: DataType, value: any) => number;
  public viewGroupRecFactory: GroupRowFactory;
  public batchChangeBegin: (type: ChangeType, method: ChangeMethod) => void;
  public batchChangeEnd: (
    type: ChangeType,
    method: ChangeMethod,
    completed?: (count: number, changeType: ChangeType) => void
  ) => void;
  public viewGroupRecTotalsComplete: (dataItem: object, row: ViewRow, rowData: object) => void;
  public viewGroupRecAddSubtractZero: (toRecord: object, fromRecord: object, mode: AddSubtractZero) => void;
  public viewRowCreate: (record: object, index: number, allRecords: object[]) => ViewRow;

  public uiContext: { components: { component: object; data: any }[] };
  public uiContextActiveComponent: { component: object; data: any };
  public estimateDataAccess: EstimateDataAccess;
  public viewGroupRecFactoryParams: any;
  public totalingFieldNames: string[] = [];
  public totalsBarAdditionalFieldNames: string[] = [];
  public descriptionOrNameFieldName: string;
  public estimate: Estimate;
  public viewRecParent: ViewRecParent | undefined;
  private totalsPageEngine: TotalsPageEngine | undefined;
  private totalsPageEngineSub: Subscription | undefined;

  combinedTotalItemStringCostItemFields: string[] = [
    CostItem.nameof('unit'),
    CostItem.nameof('conversionUnit'),
    CostItem.nameof('code'),
  ];

  combinedTotalItemStringItemFields: string[] = [
    EstimateItem.nameof('takeoffUnit'),
    EstimateItem.nameof('partNumber'),
    EstimateItem.nameof('description'),
    EstimateItem.nameof('code'),
  ];

  combinedTotalItemNumberCostItemFields: string[] = [
    CostItem.nameof('conversionUnit'),
    CostItem.nameof('conversionByUnit'),
    CostItem.nameof('conversion'),
    CostItem.nameof('conversionAdjusted'),
    CostItem.nameof('quantity'),
    CostItem.nameof('quantityAdjustment'),
    CostItem.nameof('quantityAdjusted'),
    CostItem.nameof('rate'),
    CostItem.nameof('unitCost'),
    CostItem.nameof('unitCostAdjusted'),
    CostItem.nameof('grossUnitCost'),
  ];

  // some Component with access a TranslococService needs to fill these in
  public prodUnitTimeOverQuantity: string;
  public prodUnitQuantityOverTime: string;
  public prodUnitHourText: string;
  public prodUnitUnitText: string;

  public calculateTotalsPageOnBatchEnd = false;
  public batchLevel = 0;

  public trackableChangeHappenedSubject = new Subject<TrackableChange>();
  // Subject is derived from Observable, so why convert it to latter?
  public trackableChangeHappened$ = this.trackableChangeHappenedSubject.asObservable();

  private inActiveEstimateItemStyle: CssStyleOverride;
  constructor(
    public viewState: ViewState,
    public viewRecTypeId: string,
    public translation: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    public undoRedoStack: UndoRedoStack
  ) {
    this.inActiveEstimateItemStyle = new CssStyleOverride();
    this.inActiveEstimateItemStyle.fontStyle = 'italic';

    this.fieldValueCopier = (dataItemDst: EstimatingEntity, dataItemSrc: EstimatingEntity, fieldName: string) =>
      dataItemDst.copyFieldValue(dataItemSrc, fieldName);
    this.fieldValueSetter = (dataItem: EstimatingEntity, fieldName: string, value: any) =>
      dataItem.setFieldValue(fieldName, value);
    this.fieldValueGetter = (dataItem: EstimatingEntity, fieldName: string) => dataItem.getFieldValue(fieldName);
    this.fieldChangeCheckerAllowed = (dataItem: EstimatingEntity, fieldName: string, changeMethod: ChangeMethod) =>
      dataItem.fieldChangeAllowed(fieldName, changeMethod);
    this.recordDeleteCheckerAllowed = (dataItem: EstimatingEntity, changeMethod: ChangeMethod) =>
      dataItem.recordDeleteAllowed(changeMethod);
    this.fieldChangeCheckerRequiresRetotal = (dataItem: EstimatingEntity, fieldName: string) =>
      dataItem.fieldChangeRequiresRecalc(fieldName);
    this.batchChangeBegin = (type, method) => this.doBatchChangeBegin(type, method);
    this.batchChangeEnd = (type, method) => this.doBatchChangeEnd(type, method);
    this.fieldValueFormatter = (dataItem, value, fieldName, dataType, formatString, valueToTextMap) =>
      this.formatFieldValue(dataItem, value, fieldName, dataType, formatString, valueToTextMap);
    this.fieldValueStyler = (row, value, fieldName, dataType) => this.styleFieldValue(row, value, fieldName, dataType);
  }

  trackableChangeHappened(trackableChange: TrackableChange) {
    this.trackableChangeHappenedSubject.next(trackableChange);
  }

  public destroy(): void {
    this.totalsPageEngineSub?.unsubscribe();
    this.totalsPageEngineSub = undefined;
    this.totalsPageEngine = undefined;
  }

  private styleFieldValue(row: ViewRow, value: any, fieldName: string, dataType: DataType): CssStyleOverride {
    let style: CssStyleOverride = undefined;

    if (row.dataItem instanceof EstimateItem) {
      const estimateItem = row.dataItem;

      let isActive = estimateItem.isActive;

      if (estimateItem.isAssemblyFooter) {
        let footer = estimateItem as EstimateItemParentFooter;
        let header = footer.estimateItemParentHeader;
        if (header) {
          isActive = header.isActive;
        }
      }

      if (!isActive) {
        style = new CssStyleOverride();
        style.fontStyle = 'italic';
      }
    }

    return style;
  }

  // we only display certain boolean fields for combined total items
  private isCombinedTotalItemDisplayedBoolean(fieldName: string) {
    // actually, nothing for now
    return false;
  }

  // we only display certain string fields for combined total items
  private isCombinedTotalItemDisplayedString(fieldName: string) {
    if (this.combinedTotalItemStringCostItemFields.some((cifn) => EstimateItem.isCostItemFieldName(fieldName, cifn))) {
      return true;
    }

    if (
      EstimateItem.isWbsItemFieldName(fieldName, WbsItem.nameof('code')) ||
      EstimateItem.isWbsItemFieldName(fieldName, WbsItem.nameof('name'))
    ) {
      return true;
    }

    if (this.combinedTotalItemStringItemFields.includes(fieldName)) {
      return true;
    }

    return false;
  }

  // we only display certain number fields for combined total items
  private isCombinedTotalItemDisplayedNumber(fieldName: string): boolean {
    if (this.combinedTotalItemNumberCostItemFields.some((cifn) => EstimateItem.isCostItemFieldName(fieldName, cifn))) {
      return true;
    }

    if (this.totalingFieldNames.includes(fieldName)) {
      return true;
    }

    if (fieldName === EstimateItem.nameof('totalUnitCost') || fieldName === EstimateItem.nameof('grossUnitCost')) {
      return true;
    }

    return false;
  }

  private getConversionUnitText(dataItem: EstimateItem, value: string, fieldName: string): string {
    let text = '';
    if (value !== undefined) {
      const cifn = dataItem.getCostItemAndFieldName(fieldName);
      if (cifn?.costItem?.costType?.hasHours && cifn.costItem.conversion) {
        text = cifn.costItem.conversionUnitText(
          value,
          dataItem.takeoffUnit,
          this.prodUnitHourText,
          this.prodUnitUnitText
        );
      } else {
        text = '';
      }
    }

    return text;
  }

  private formatFieldValue(
    dataItem: object,
    value: any,
    fieldName: string,
    dataType: DataType,
    formatString: string,
    valueToTextMap: ValueToText[] | undefined
  ): string {
    let text: string | undefined = undefined;

    // if we get through these tests below and 'text' remains undefined, we know we can just take
    // the 'value' that was input to this method and format it normally
    if (dataItem instanceof EstimateItemParentFooter) {
      if ((dataType === DataType.Number || dataType == DataType.Boolean) && value == undefined) {
        text = '';
      } else if (fieldName === EstimateItem.nameof('isActive')) {
        text = '';
      }
    } else if (dataItem instanceof EstimateItemGroupRow && !(dataItem instanceof EstimateItemParentHeader)) {
      text = this.formatGroupRowFieldValue(dataItem, value, fieldName, dataType);
    } else if (dataItem instanceof EstimateItem) {
      if (value == undefined) {
        if (dataType === DataType.Number) {
          value = 0;
        } else if (dataType === DataType.Boolean) {
          if (dataItem instanceof EstimateItemParentHeader) {
            if (
              fieldName === EstimateItem.nameof('isTaxable') ||
              EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('isCostItemPopulated'))
            ) {
              text = '';
            } else {
              value = false;
            }
          }
        }
      }

      if (
        dataType === DataType.Number &&
        EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('costAdjustmentMethod'))
      ) {
        const vtt = valueToTextMap?.find((vtt) => vtt.value === value);
        if (vtt) {
          text = vtt.text;
        }
      } else {
        if (dataType === DataType.Number && this.totalsPageEngine?.isCalculating) {
          if (
            (value ?? 0) !== 0 &&
            fieldName.indexOf('gross') >= 0 &&
            this.estimate.showGrossColumnDashesWhileRecalculating
          ) {
            text = FormatParse.getFormattedNumberText(NaN, '');
          }
        }

        if (dataItem.hasTakeoffQuantity) {
          //handle Productivity Unit
          if (
            dataType === DataType.String &&
            EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('conversionUnit'))
          ) {
            text = this.getConversionUnitText(dataItem, value, fieldName);
          }
        }
      }
    } else if (dataItem instanceof TotalsPageRowItem) {
      if (dataType === DataType.Number && fieldName === TotalsPageRowItem.nameof('calcType')) {
        text = '';
        if (dataItem.isMarkup) {
          if (valueToTextMap) {
            const vtt = valueToTextMap.find((vtt) => vtt.value === value);
            if (vtt) {
              text = vtt.text;
            }
          } else {
            text = value.toString();
          }
        }
      } else if (dataType === DataType.Number) {
        const viewInfo = this.viewState.getViewInfo();
        if (viewInfo?.rowFormattingRules?.length) {
          for (let rule of viewInfo.rowFormattingRules) {
            if (
              rule.matchColumnFieldNames?.length &&
              !rule.matchColumnFieldNames.some((fn) => FieldPath.matchPartialPaths(fn, fieldName))
            ) {
              break;
            }

            if (ConditionUtils.recordMatchesConditions(dataItem, rule.conditions)) {
              formatString = rule.format;
              break;
            }
          }
        }

        if (
          (dataItem.type === TotalsPageRowItemType.TabularNetCostsPerUnit ||
            dataItem.type === TotalsPageRowItemType.TabularGrandCostsPerUnit) &&
          this.estimate.estimateInfo?.sections?.jobEstimate?.jobUnit
        ) {
          text = FormatValue.format(dataItem, value, fieldName, dataType, formatString);
          if (text) {
            text += ' / ' + this.estimate.estimateInfo.sections.jobEstimate.jobUnit;
          }
        }
      }
    } else if (dataItem instanceof WbsItem) {
      const wbsItem = dataItem;
      const isAlternate = wbsItem.estimate.isAlternateWbsTypeOrHierarchy(wbsItem.wbsType);
      if (isAlternate) {
        if (fieldName === FieldPath.nameof<WbsItem>('isAlternateChildrenExclusive') && wbsItem.isLowestLevel) {
          text = '';
        } else if (fieldName === FieldPath.nameof<WbsItem>('isAlternateActive') && !wbsItem.isLowestLevel) {
          text = '';
        } else if (
          fieldName === FieldPath.nameof<WbsItem>('isAlternateChildrenExclusive') &&
          (wbsItem.isLowestLevel || wbsItem.isUnassignedWbsItem)
        ) {
          text = '';
        } else if (fieldName === FieldPath.nameof<WbsItem>('name') && wbsItem.isUnassignedWbsItem) {
          text = wbsItem.estimate.estimateInfo.sections.wbs.alternateBaseEstimateName;
        }
      } else {
        if (fieldName === FieldPath.nameof<WbsItem>('name') && wbsItem.isUnassignedWbsItem) {
          text = wbsItem.estimate.unassignedWbsItemName;
        }
      }
    }

    if (text === undefined) {
      text = FormatValue.format(dataItem, value, fieldName, dataType, formatString);
    }

    return text;
  }

  private formatGroupRowFieldValue(
    dataItem: EstimateItemGroupRow,
    value: any,
    fieldName: string,
    dataType: DataType
  ): string {
    let text: string = undefined;

    if (fieldName === this.descriptionOrNameFieldName) {
      if (dataItem.sorts && dataItem.sorts[dataItem.level]) {
        const headerFieldName = dataItem.sorts[dataItem.level].fieldName;
        if (
          dataType === DataType.String &&
          EstimateItem.isCostItemFieldName(headerFieldName, CostItem.nameof('conversionUnit'))
        ) {
          if (value === ConversionUnitKey.TimePerQty) {
            text = this.prodUnitTimeOverQuantity;
          } else if (value === ConversionUnitKey.QtyPerTime) {
            text = this.prodUnitQuantityOverTime;
          }
        }
      }
    } else if (EstimateItem.isWbsMappableFieldName(fieldName)) {
      // let this pass unmolested
    } else if (dataType === DataType.Boolean) {
      if (dataItem.isCombinedTotalItem) {
        if (!this.isCombinedTotalItemDisplayedBoolean(fieldName)) {
          text = '';
        }
      } else {
        text = '';
      }
    } else if (dataType === DataType.String) {
      if (dataItem.isCombinedTotalItem) {
        if (!this.isCombinedTotalItemDisplayedString(fieldName)) {
          text = '';
        } else if (EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('conversionUnit'))) {
          text = this.getConversionUnitText(dataItem, value, fieldName);
        }
      } else {
        if (EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('conversionUnit'))) {
          text = this.getConversionUnitText(dataItem, value, fieldName);
        } else if (fieldName !== EstimateItem.nameof('takeoffUnit')) {
          text = '';
        }
      }
    } else if (dataType === DataType.Number) {
      if (dataItem.isCombinedTotalItem) {
        if (!this.isCombinedTotalItemDisplayedNumber(fieldName)) {
          text = '';
        }
      } else if (dataItem.groupType !== ViewRecGroupType.GrandTotal) {
        if (this.totalingFieldNames.indexOf(fieldName) < 0) {
          text = '';
        }
      }
    }

    return text;
  }

  private doBatchChangeBegin(type: ChangeType, method: ChangeMethod): void {
    this.batchLevel++;
    this.calculateTotalsPageOnBatchEnd = false;

    if (method != ChangeMethod.Undo && method != ChangeMethod.Redo) {
      this.undoRedoStack.startBlock(this.uiContext, type, method);
    }

    if (this.estimateDataAccess) {
      switch (type) {
        case ChangeType.Update: {
          this.estimateDataAccess.batchUpdateBegin();
          break;
        }
        case ChangeType.Delete: {
          this.estimateDataAccess.batchDeleteBegin();
          break;
        }
        case ChangeType.Add: {
          this.estimateDataAccess.batchAddBegin();
          break;
        }
      }
    }
  }

  private doBatchChangeEnd(
    type: ChangeType,
    method: ChangeMethod,
    completed?: (count: number, changeType: ChangeType) => void
  ): void {
    if (method != ChangeMethod.Undo && method != ChangeMethod.Redo) {
      this.undoRedoStack.endBlock();
    }

    if (this.estimateDataAccess) {
      switch (type) {
        case ChangeType.Update: {
          this.estimateDataAccess.batchUpdateEnd((count) => {
            if (completed) {
              completed(count, type);
            }
          });
          break;
        }
        case ChangeType.Delete: {
          this.estimateDataAccess.batchDeleteEnd((count) => {
            if (completed) {
              completed(count, type);
            }
          });
          break;
        }
        case ChangeType.Add: {
          this.estimateDataAccess.batchAddEnd((count) => {
            if (completed) {
              completed(count, type);
            }
          });
          break;
        }
      }
    }

    this.batchLevel--;

    if (this.calculateTotalsPageOnBatchEnd && this.batchLevel === 0) {
      this.calculateTotalsPageOnBatchEnd = false;
      this.calculateTotalsPage();
    }
  }

  public get orderFieldName(): string {
    // all the Twine records that can end up in a grid have an order field
    return FieldPath.nameof<EstimatingEntity>('order');
  }

  loadCombineItemsGrossTotals(estimate: Estimate, viewState: ViewState, grossFieldNames: string[]) {
    const count = viewState.getRowCount();
    const temp = new EstimateItemGroupRow(estimate, '');
    temp.groupType = ViewRecGroupType.CombinedTotal;

    // find all any combinedTotal items and sum up the grossTotals fields of the child items
    for (let ix = 0; ix < count; ++ix) {
      const row = viewState.getRowAtIndex(ix);
      if (
        ViewRow.isDataItemRow(row) &&
        row.dataItem instanceof EstimateItemGroupRow &&
        row.dataItem.isCombinedTotalItem
      ) {
        const combinedTotaltem = row.dataItem;
        const childItems = row.combinedLikeItems.map((cli) => cli.dataItem);
        viewState.totalizeViewRecs(temp, childItems, grossFieldNames);
        grossFieldNames.forEach((fieldName) => {
          combinedTotaltem.copyFieldValue(temp, fieldName);
        });

        combinedTotaltem.recalcGrandTotalAndUnitCost(true);
      }
    }
  }

  calculateTotalsPage() {
    if (!this.estimate || !this.estimate.estimateItems) {
      return;
    }

    if (!this.totalsPageEngine) {
      this.totalsPageEngine = new TotalsPageEngine();
      this.totalsPageEngineSub = this.totalsPageEngine.done$.subscribe((event) => {
        const tpiTotal = this.estimate.totalsPageItems.find((tpi) => tpi.isGrandTotal);
        this.estimate.total = tpiTotal ? tpiTotal.calculatedTotals.total : 0;
        this.estimate.loadNetCostsFromItems();
        if (this.viewState) {
          const grossFieldNames = this.totalingFieldNames.filter((fieldName) => {
            EstimateItem.isCostItemFieldName(fieldName, CostItem.nameof('grossTotal')) ||
              fieldName == EstimateItem.nameof('grossTotal');
          });

          this.loadCombineItemsGrossTotals(this.estimate, this.viewState, grossFieldNames);
          this.viewState.totalizeTable(grossFieldNames);
        }
      });
    }

    this.totalsPageEngine.stop();
    if (this.estimate.showTotalsPageDashesWhileRecalculating) {
      this.estimate.total = NaN;
      this.estimate.initNetCosts(true);
    } else {
      this.estimate.total = 0;
      this.estimate.initNetCosts();
    }

    this.totalsPageEngine.markups = this.estimate.totalsPageItems
      .getAll()
      .filter((m) => m.active)
      .sort((a, b) => TotalsPageItem.sort(a, b));

    this.totalsPageEngine.items = this.estimate.estimateItems.filter((item) => item.isNormalItem);

    // To increase performance of calculation, we only work on costTypes that actually have some non-zero data in them.
    // No point in adding up a whole bunch of zeros
    const populatedCostTypes = this.estimate.getPopulatedCostTypes(true);
    const costTypeCodes = populatedCostTypes.map((ct) => ct.code);

    // sorting these is presumably just for convenience while debugging
    this.totalsPageEngine.costTypeCodes = costTypeCodes.sort((c1, c2) =>
      FieldUtils.toLocaleUpperCase(c1).compareAlphaNumeric(FieldUtils.toLocaleUpperCase(c2))
    );

    this.totalsPageEngine.start();
  }

  public estimateItemFieldChangesEffectTotalsPage(entity: EstimateItem, fieldNames: string[]) {
    return true;
  }

  private getWbsTypeCode(
    fieldName: string,
    estimateItem: EstimateItem,
    wbsItem: WbsItem | undefined
  ): string | undefined {
    let wbsTypeCode: string | undefined;

    if (wbsItem) {
      if (wbsItem instanceof WbsItem) {
        wbsTypeCode = wbsItem.wbsType.code;
      } else {
        return undefined;
      }
    } else {
      const wifn = estimateItem.getWbsItemAndFieldName(fieldName);
      let wbsType = wifn?.wbsItem?.wbsType;
      if (wbsType?.wbsHierarchy.wbsTypes) {
        wbsType = wbsType.wbsHierarchy.wbsTypes.last();
        wbsTypeCode = wbsType?.code;
      }
    }

    return wbsTypeCode;
  }

  // One source is the grid
  public fieldWasChanged(
    entity: EstimatingEntity,
    fieldName: string,
    newValue: any,
    changeMethod: ChangeMethod
  ): boolean {
    let trackableChangeUpdate: TrackableChangeUpdate;
    let calculateTotalsPage = true;
    let saveChanges = true;

    if (entity instanceof EstimateItemGroupRow) {
      saveChanges = false;

      if (entity.isCombinedTotalItem) {
        if (entity.childItems) {
          try {
            this.batchChangeBegin(ChangeType.Update, changeMethod);
            entity.childItems?.forEach((childItem) => {
              this.fieldWasChanged(childItem, fieldName, newValue, changeMethod);
            });
          } finally {
            this.batchChangeEnd(ChangeType.Update, changeMethod);

            if (!EstimateItem.isWbsItemFieldName(fieldName)) {
              entity.setFieldValue(fieldName, newValue);
            } else {
              // we allow the user to assign a WBS to the Combined Total Item, to reflect the children
              const estimateItem = entity as EstimateItem;
              const wbsItem = newValue as WbsItem;
              let wbsTypeCode = this.getWbsTypeCode(fieldName, estimateItem, wbsItem);

              if (wbsTypeCode) {
                estimateItem.assignWbsItemByWbsTypeCode(wbsTypeCode, wbsItem);
              }
            }

            this.viewState.totalizeViewRecs(entity, entity.childItems, this.totalingFieldNames);
          }
        }
      } else {
        const quantityField =
          fieldName === EstimateItem.nameof('takeoffQuantity') ||
          fieldName === EstimateItem.nameof('takeoffQuantityAdjusted');
        const unitField = fieldName === EstimateItem.nameof('takeoffUnit');
        const keyQuantityTypeField = fieldName === EstimateItem.nameof('keyQuantityType');
        if (quantityField || unitField || keyQuantityTypeField) {
          if (entity.groupType === ViewRecGroupType.GrandTotal) {
            // for now the grandtotal row is a readonly wijmo footer row
          } else if (
            entity.groupType === ViewRecGroupType.HeadTotal ||
            entity.groupType === ViewRecGroupType.TailTotal
          ) {
            const wbsItem = entity.getSortWbsItem();
            if (wbsItem) {
              const rowId = entity.id;
              const rowIndex = this.viewState.viewTable.getRowIndexFromId(rowId).toString();
              entity = wbsItem;
              if (quantityField) {
                fieldName = WbsItem.nameof('quantity');
              } else if (unitField) {
                fieldName = WbsItem.nameof('unit');
              } else if (keyQuantityTypeField) {
                fieldName = WbsItem.nameof('keyQuantityType');
              }

              const oldValue = wbsItem.getFieldValue(fieldName);
              saveChanges = oldValue != newValue;
              if (saveChanges) {
                wbsItem.setFieldValue(fieldName, newValue);
                trackableChangeUpdate = new TrackableChangeUpdate(rowIndex, wbsItem.id, wbsItem.typeId, fieldName);
                trackableChangeUpdate.changeMethod = changeMethod;

                trackableChangeUpdate.addFieldChange(fieldName, oldValue, newValue);
              }
            }
          }
        }
      }
    } else if (entity instanceof EstimateItem) {
      const changedFieldNames: string[] = [];

      if (EstimateItem.isWbsItemFieldName(fieldName)) {
        const item = entity as EstimateItem;
        const wbsItem = newValue as WbsItem;
        let wbsTypeCode = this.getWbsTypeCode(fieldName, item, wbsItem);

        if (!wbsTypeCode) {
          return false;
        }

        trackableChangeUpdate = item.assignWbsItemByWbsTypeCode(wbsTypeCode, wbsItem);
        trackableChangeUpdate.changeMethod = changeMethod;
        const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues, 2);
        fieldNamesFromChanges.forEach((fieldName) => changedFieldNames.push(fieldName));
      } else {
        const oldValue = entity.getFieldValue(fieldName);
        const oldTotal = entity.total ?? 0;

        if (fieldName === EstimateItem.nameof('isActive')) {
          // this is for
          entity.setFieldValue(fieldName, newValue);

          saveChanges = false;
          if (oldValue !== newValue) {
            calculateTotalsPage = true;
          }
        } else {
          const quantityField =
            fieldName === EstimateItem.nameof('takeoffQuantity') ||
            fieldName === EstimateItem.nameof('takeoffQuantityAdjusted');
          const cict = entity.getCostItemAndTypeFromFieldName(fieldName);

          entity.setFieldValue(fieldName, newValue);

          trackableChangeUpdate = entity.recalcOnFieldChange(fieldName, oldValue, newValue);
          // make the fromValues costItem empty if it was before we applied change through setFieldValue
          if (
            cict &&
            cict.costItem == undefined &&
            cict.costType &&
            trackableChangeUpdate.fromValues[EstimateItem.nameof('costItemsByCode')]
          ) {
            if (trackableChangeUpdate.fromValues[EstimateItem.nameof('costItemsByCode')][cict.costType.code]) {
              delete trackableChangeUpdate.fromValues[EstimateItem.nameof('costItemsByCode')][cict.costType.code];
            }
            if (Object.keys(trackableChangeUpdate.fromValues[EstimateItem.nameof('costItemsByCode')]).length == 0) {
              delete trackableChangeUpdate.fromValues[EstimateItem.nameof('costItemsByCode')];
            }
          } else if (quantityField) {
            const pass = entity.addEditPass(oldValue, entity.takeoffUnit, newValue, entity.takeoffUnit);
            const passKey = Pass.composePassNumberFieldName(pass.passNumber);

            trackableChangeUpdate.toValues[EstimateItem.nameof('passesByNumber')] = { [passKey]: pass };
          }

          trackableChangeUpdate.changeMethod = changeMethod;
          const fieldNamesFromChangesFrom = this.getPropertyPathsFromObject(
            entity.typeId,
            trackableChangeUpdate.fromValues
          );
          const fieldNamesFromChangesTo = this.getPropertyPathsFromObject(
            entity.typeId,
            trackableChangeUpdate.toValues
          );
          FieldPath.combinePathArrays(fieldNamesFromChangesFrom, fieldNamesFromChangesTo).forEach((elem) =>
            changedFieldNames.push(elem)
          );

          if (!changedFieldNames.includes(fieldName)) {
            changedFieldNames.push(fieldName);
          }

          const newTotal = entity.total ?? 0;
          if (oldTotal != newTotal) {
            entity.updateWbsItemsOnGrandTotalChanged(newTotal - oldTotal);
          }
        }

        calculateTotalsPage = this.estimateItemFieldChangesEffectTotalsPage(entity, changedFieldNames);
      }
    } else if (entity instanceof TotalsPageItem || entity instanceof TotalsPageRowItem) {
      const oldValue = entity.getFieldValue(fieldName);
      entity.setFieldValue(fieldName, newValue);
      if (entity instanceof TotalsPageRowItem) {
        entity = entity.totalsPageItem;
        if (fieldName === TotalsPageRowItem.nameof('percent')) {
          fieldName = TotalsPageItem.nameof('value');
        }
      }

      entity.setFieldValue(fieldName, newValue);
      trackableChangeUpdate = new TrackableChangeUpdate(entity.id, entity.id, entity.typeId, fieldName);
      trackableChangeUpdate.changeMethod = changeMethod;

      trackableChangeUpdate.addFieldChange(fieldName, oldValue, newValue);

      if (fieldName === TotalsPageItem.nameof('name') || fieldName === TotalsPageItem.nameof('tag')) {
        calculateTotalsPage = false;
      }
    } else if (entity instanceof WbsItem) {
      const oldValue = entity.getFieldValue(fieldName);
      entity.setFieldValue(fieldName, newValue);
      trackableChangeUpdate = new TrackableChangeUpdate(entity.id, entity.id, entity.typeId, fieldName);
      trackableChangeUpdate.changeMethod = changeMethod;

      trackableChangeUpdate.addFieldChange(fieldName, oldValue, newValue);
    }

    if (saveChanges) {
      if (this.estimateDataAccess) {
        this.estimateDataAccess.updateItem(entity.typeId, entity, fieldName, trackableChangeUpdate, changeMethod);
      }
    }

    if (trackableChangeUpdate) {
      this.trackableChangeHappened(trackableChangeUpdate);
      if (!(changeMethod == ChangeMethod.Undo || changeMethod == ChangeMethod.Redo)) {
        this.undoRedoStack.addChange(trackableChangeUpdate, this.uiContext);
      }
    }

    if (calculateTotalsPage) {
      if (this.batchLevel) {
        this.calculateTotalsPageOnBatchEnd = true;
      } else {
        this.calculateTotalsPage();
      }
    }

    return true;
  }

  public getPropertyPathsFromObject(typeId: string, toValues: object) {
    if (typeId == EstimateItem.typeId) {
      return EstimateItem.getPropertyPathsFromObject(toValues);
    } else if (typeId == TotalsPageItem.typeId) {
      return TotalsPageItem.getPropertyPathsFromObject(toValues);
    }

    return [];
  }

  public fieldWasChangedTrackableChange(
    entity: EstimatingEntity,
    trackableChangeUpdate: TrackableChangeUpdate,
    uiContext: object
  ): boolean {
    let calculateTotalsPage = true;
    const fieldName = trackableChangeUpdate.baseChangeFieldName;
    const changeMethod = trackableChangeUpdate.changeMethod;
    const newValue = FieldPath.getValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName);

    if (entity instanceof EstimateItemGroupRow && entity.isCombinedTotalItem) {
      if (entity.childItems) {
        try {
          this.batchChangeBegin(ChangeType.Update, changeMethod);
          entity.childItems?.forEach((childItem) => {
            this.fieldWasChangedTrackableChange(childItem, trackableChangeUpdate, uiContext);
          });
        } finally {
          this.batchChangeEnd(ChangeType.Update, changeMethod);

          this.viewState.totalizeViewRecs(entity, entity.childItems, this.totalingFieldNames);
        }
      }
    } else {
      if (entity instanceof EstimateItem) {
        const changedFieldNames: string[] = [];
        if (EstimateItem.isWbsItemFieldName(fieldName)) {
          const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues, 2);
          fieldNamesFromChanges.forEach((fieldName) => changedFieldNames.push(fieldName));
        } else {
          const fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(trackableChangeUpdate.toValues);
          fieldNamesFromChanges.forEach((elem) => changedFieldNames.push(elem));

          if (!changedFieldNames.includes(fieldName)) {
            changedFieldNames.push(fieldName);
          }
        }

        calculateTotalsPage = this.estimateItemFieldChangesEffectTotalsPage(entity, changedFieldNames);
      } else if (entity instanceof TotalsPageItem || entity instanceof TotalsPageRowItem) {
        entity.setFieldValue(fieldName, newValue);
        if (entity instanceof TotalsPageRowItem) {
          entity = entity.totalsPageItem;
          entity.setFieldValue(fieldName, newValue);
        }

        if (fieldName === TotalsPageItem.nameof('name') || fieldName === TotalsPageItem.nameof('tag')) {
          calculateTotalsPage = false;
        }
      }

      if (this.estimateDataAccess) {
        this.estimateDataAccess.updateItem(entity.typeId, entity, fieldName, trackableChangeUpdate, changeMethod);
      }

      if (trackableChangeUpdate) {
        this.trackableChangeHappened(trackableChangeUpdate);
        if (!(changeMethod == ChangeMethod.Undo || changeMethod == ChangeMethod.Redo)) {
          this.undoRedoStack.addChange(trackableChangeUpdate, uiContext ?? this.uiContext);
        }
      }

      if (calculateTotalsPage) {
        if (this.batchLevel) {
          this.calculateTotalsPageOnBatchEnd = true;
        } else {
          this.calculateTotalsPage();
        }
      }
    }

    return true;
  }

  public getViewRecs(): ViewRec[] {
    let viewRecs: ViewRec[] = [];

    if (this.viewRecParent !== undefined) {
      viewRecs = this.viewRecParent.getAllChildren(this.viewRecTypeId);
      if (this.viewRecTypeId === TypeId.TotalsPageRowItem) {
        // Fill in the special row names
        const typeAndKeys: { type: TotalsPageRowItemType; key: string }[] = [
          { type: TotalsPageRowItemType.TabularPercentOfNetCosts, key: 'percentOfNetCostsRowName' },
          { type: TotalsPageRowItemType.TabularPercentOfGrandCosts, key: 'percentOfGrandCostsRowName' },
          { type: TotalsPageRowItemType.TabularNetCostsPerUnit, key: 'netCostsPerUnitRowName' },
          { type: TotalsPageRowItemType.TabularGrandCostsPerUnit, key: 'grandCostsPerUnitRowName' },
          { type: TotalsPageRowItemType.TabularHours, key: 'hoursRowName' },
        ];
        typeAndKeys.forEach((typeAndKey) => {
          const rowItem = viewRecs.find(
            (vr) => vr instanceof TotalsPageRowItem && vr.type === typeAndKey.type
          ) as TotalsPageRowItem;
          if (rowItem) {
            rowItem.name = this.translation.translate('fieldDisplayNames.totalsPageRowItem.' + typeAndKey.key);
          }
        });
      }
    }

    return viewRecs;
  }

  createBlankItem(typeId: string, pseudo?: boolean): ViewRec | undefined {
    let estimate: Estimate | undefined;
    let entityCreated: EstimatingEntity | undefined;

    if (typeId === EstimateItem.typeId) {
      estimate = this.viewRecParent as Estimate;
      const estimateItem = new EstimateItem(estimate, estimate.getNewRecordId(pseudo));
      estimate.wbsTypes.forEach((wbsType) => {
        const unassignedWbsItem = wbsType.unassignedWbsItem;
        if (unassignedWbsItem && unassignedWbsItem.wbsType && unassignedWbsItem.wbsType.code) {
          estimateItem.updateWbsItemByCode(unassignedWbsItem);
        }
      });

      entityCreated = estimateItem;
    } else if (typeId === TypeId.TotalsPageRowItem) {
      estimate = this.viewRecParent as Estimate;
      const tpri = new TotalsPageRowItem(estimate, estimate.getNewRecordId(pseudo));
      tpri.type = TotalsPageRowItemType.Spacer;
      entityCreated = tpri;
    }

    return entityCreated;
  }

  rowWasDeleted(viewRec: EstimatingEntity, changeMethod: ChangeMethod): boolean {
    const estimate = this.viewRecParent as Estimate;
    let viewRecTypeId = '';

    if (viewRec instanceof EstimateItem) {
      estimate.estimateItems.removeById(viewRec.id);
      viewRecTypeId = TypeId.EstimateItem;
    } else if (viewRec instanceof TotalsPageRowItem) {
      //viewRec = viewRec.totalsPageItem;
      //if (viewRec)
      estimate.totalsPageItems.removeById(viewRec.id);

      viewRecTypeId = TypeId.TotalsPageItem;
    } else if (viewRec instanceof TotalsPageItem) {
      estimate.totalsPageItems.removeById(viewRec.id);
      viewRecTypeId = TypeId.TotalsPageItem;
    }

    if (viewRec && !(viewRec instanceof EstimateItemParentFooter)) {
      if (this.estimateDataAccess) {
        this.estimateDataAccess.deleteItem(viewRecTypeId, viewRec as EstimatingEntity, changeMethod);
      }

      const trackableChangeDelete = new TrackableChangeDeleteRecord(viewRec, changeMethod);
      this.trackableChangeHappened(trackableChangeDelete);

      this.undoRedoStack.addChange(trackableChangeDelete, this.uiContext);

      this.calculateTotalsPage();
    }
    return true;
  }

  public resolveToRecsAndField(
    entity: EstimatingEntity,
    fieldName: string,
    recTypeIdTo: string
  ): { viewRecs: ViewRec[]; fieldName: string } {
    const entities: EstimatingEntity[] = [];
    const typeId = entity.typeId;

    if (recTypeIdTo === typeId) {
      entities.push(entity);
    }

    return { viewRecs: entities, fieldName: fieldName };
  }

  public isPassChangeMethod(changeMethod: ChangeMethod) {
    return (
      changeMethod === ChangeMethod.AddQuantity ||
      changeMethod === ChangeMethod.SubtractQuantity ||
      changeMethod === ChangeMethod.UpdateQuantity ||
      changeMethod === ChangeMethod.ReplacePass ||
      changeMethod === ChangeMethod.RemovePass
    );
  }

  public doUndoRedoFieldChange(uc: UndoableChangeField, isRedo: boolean, uiContext: object): boolean {
    const estimate = this.viewRecParent as Estimate;
    const valuesObject = isRedo ? uc.toValues : uc.fromValues;
    const otherValuesObject = isRedo ? uc.fromValues : uc.toValues;

    let fieldNamesFromChanges: string[];
    let entity: EstimatingEntity;
    let calculateTotalsPage = false;

    if (uc.typeIdOfRecord == TypeId.EstimateItem) {
      const estimateItem = estimate.estimateItems.getById(uc.idOfRecord);
      entity = estimateItem;

      if (EstimateItem.isWbsItemFieldName(uc.baseChangeFieldName)) {
        fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(valuesObject, 2);
        let wbsItem = FieldPath.getValueFromPropertyPath(valuesObject, uc.baseChangeFieldName) as WbsItem;
        // make sure we are on the lowest level
        let wbsType = wbsItem.wbsType;
        if (wbsType && wbsType.wbsHierarchy) {
          wbsType = wbsType.wbsHierarchy.wbsTypes.last();
          wbsItem = FieldPath.getValueFromPropertyPath(valuesObject, EstimateItem.composeWbsItemFieldName(wbsType));
        }

        estimateItem.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, wbsItem);
        if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
          if (
            !this.viewState.setSelectionByRowIdAndFieldName(estimateItem.id, uc.baseChangeFieldName + '.code') &&
            !this.viewState.setSelectionByRowIdAndFieldName(estimateItem.id, uc.baseChangeFieldName + '.name')
          ) {
            // Try to find a cell to focus on
            const wbsTypes = [...wbsType.wbsHierarchy.wbsTypes].reverse();
            for (let index = 0; index < wbsTypes.length; ++index) {
              let fieldName = EstimateItem.composeWbsItemFieldName(wbsTypes[index], 'code');
              if (this.viewState.setSelectionByRowIdAndFieldName(estimateItem.id, fieldName)) {
                break;
              }
              fieldName = EstimateItem.composeWbsItemFieldName(wbsTypes[index], 'name');
              if (this.viewState.setSelectionByRowIdAndFieldName(estimateItem.id, fieldName)) {
                break;
              }
            }
          }
        }
      } else {
        const isQtyField = uc.baseChangeFieldName === EstimateItem.nameof('takeoffQuantity');
        const fieldNames = FieldPath.getPropertyPathsFromObject(valuesObject);
        const fieldNamesOther = FieldPath.getPropertyPathsFromObject(otherValuesObject);
        fieldNamesFromChanges = FieldPath.combinePathArrays(fieldNames, fieldNamesOther);
        if (isQtyField && this.isPassChangeMethod(uc.changeMethod)) {
          const passesByNumberKey = EstimateItem.nameof('passesByNumber');
          let passFieldNames = fieldNamesFromChanges.filter((fn) => fn.startsWith(passesByNumberKey + '.'));
          let nonPassFieldNames = fieldNamesFromChanges.filter((fn) => !fn.startsWith(passesByNumberKey + '.'));
          passFieldNames = passFieldNames.map((fn) => FieldPath.getPartialObjectPath(fn, 2));
          fieldNamesFromChanges = FieldPath.combinePathArrays(nonPassFieldNames, passFieldNames);
        }

        FieldPath.sortPropertyPaths(fieldNamesFromChanges).forEach((fieldName) => {
          let value = FieldPath.getValueFromPropertyPath(valuesObject, fieldName);
          if (value === undefined) {
            value = estimateItem.getDefaultValueByFieldName(fieldName);
          }

          estimateItem.setFieldValue(fieldName, value);
        });

        if (isQtyField && this.isPassChangeMethod(uc.changeMethod) && this.takeoffCalculatorService) {
          this.takeoffCalculatorService.store(
            TakeoffCalculatorMessageKey.PassesChanged,
            new PassesChange(estimateItem.id, estimateItem.passesByNumber)
          );
        }

        if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
          this.viewState.setSelectionByRowIdAndFieldName(estimateItem.id, uc.baseChangeFieldName);
        }
      }

      calculateTotalsPage = this.estimateItemFieldChangesEffectTotalsPage(estimateItem, fieldNamesFromChanges);
    } else if (uc.typeIdOfRecord == TypeId.TotalsPageItem || uc.typeIdOfRecord == TypeId.TotalsPageRowItem) {
      let tpi = estimate.totalsPageItems.getById(uc.idOfRecord);
      let tpri = estimate.totalsPageRowItems.find((tpri) => tpri.id == uc.idOfRecord);

      entity = uc.typeIdOfRecord == TypeId.TotalsPageItem ? tpi : tpri;

      fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(valuesObject);
      fieldNamesFromChanges.forEach((fieldName) => {
        const value = FieldPath.getValueFromPropertyPath(valuesObject, fieldName);
        entity.setFieldValue(fieldName, value);
      });

      if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        let selectTofieldName = uc.baseChangeFieldName;

        if (
          this.viewState.viewRecTypeId === TypeId.TotalsPageRowItem &&
          uc.baseChangeFieldName === TotalsPageItem.nameof('value')
        ) {
          selectTofieldName = TotalsPageRowItem.nameof('percent');
        }

        this.viewState.setSelectionByRowIdAndFieldName(entity.id, selectTofieldName);
      } else if (this.uiContextActiveComponent.component instanceof EstimateComponent) {
        this.uiContextActiveComponent.component.focusedTotalsPageFieldName = uc.baseChangeFieldName;
      }

      calculateTotalsPage = !(
        uc.baseChangeFieldName == TotalsPageItem.nameof('name') ||
        uc.baseChangeFieldName == TotalsPageItem.nameof('tag')
      );
    } else if (this.uiContextActiveComponent.component instanceof EstimateInfoComponent) {
      this.uiContextActiveComponent.component.setFocusToFieldByFieldName(uc.baseChangeFieldName);
    } else if (uc.typeIdOfRecord == TypeId.WbsItem) {
      let wi = estimate.wbsItems.getById(uc.idOfRecord);
      entity = wi;

      fieldNamesFromChanges = FieldPath.getPropertyPathsFromObject(valuesObject);
      fieldNamesFromChanges.forEach((fieldName) => {
        const value = FieldPath.getValueFromPropertyPath(valuesObject, fieldName);
        entity.setFieldValue(fieldName, value);
      });

      if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        let selectTofieldName = uc.baseChangeFieldName;

        if (
          this.viewState.viewRecTypeId === TypeId.EstimateItem &&
          uc.baseChangeFieldName === WbsItem.nameof('quantity')
        ) {
          selectTofieldName = EstimateItem.nameof('takeoffQuantity');
        } else if (
          this.viewState.viewRecTypeId === TypeId.EstimateItem &&
          uc.baseChangeFieldName === WbsItem.nameof('unit')
        ) {
          selectTofieldName = EstimateItem.nameof('takeoffUnit');
        }

        this.viewState.setSelectionByRowIdAndFieldName(uc.idOfRow, selectTofieldName);
      }
    }

    if (entity) {
      const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;
      this.viewState.notifyFieldChanged(entity, entity.typeId, uc.baseChangeFieldName, method);

      const tcu = new TrackableChangeUpdate(uc.idOfRow, uc.idOfRecord, uc.typeIdOfRecord, uc.baseChangeFieldName);
      tcu.fromValues = otherValuesObject;
      tcu.toValues = valuesObject;
      tcu.changeMethod = method;

      this.trackableChangeHappened(tcu);
      this.estimateDataAccess.updateItem(entity.typeId, entity, uc.baseChangeFieldName, tcu, method);
      this.undoRedoStack.entryUndone.emit({ id: entity.id, fieldName: uc.baseChangeFieldName, method: method });
    }

    if (calculateTotalsPage) {
      this.calculateTotalsPage();
    }
    return true;
  }

  public doUndoRedoAddChange(uc: UndoableChangeAddRecord, isRedo, uiContext: object): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;
    const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;
    let calculateTotalsPage = false;
    let entity: EstimatingEntity;
    let repository: RepositoryById<EstimatingEntity>;
    let viewRecTypeId: string;
    let isEstimateItem = false;
    let isTotalsPageItem = false;
    let restoreUIContext = true;

    if (uc.addedRecord instanceof EstimateItem) {
      isEstimateItem = true;
      repository = estimate.estimateItems;
      viewRecTypeId = TypeId.EstimateItem;
    } else if (uc.addedRecord instanceof TotalsPageItem || uc.addedRecord instanceof TotalsPageRowItem) {
      isTotalsPageItem = true;
      repository = estimate.totalsPageItems;
      viewRecTypeId = TypeId.TotalsPageRowItem;
    }

    if (isRedo) {
      if (isEstimateItem) {
        const estimateItem = uc.addedRecord as EstimateItem;
        entity = estimateItem;

        calculateTotalsPage = estimateItem.hasTotalsPageTotalingValues;
      } else if (isTotalsPageItem) {
        const totalsPageItem =
          uc.addedRecord instanceof TotalsPageItem
            ? (uc.addedRecord as TotalsPageItem)
            : (uc.addedRecord as TotalsPageRowItem).totalsPageItem;
        entity = totalsPageItem;

        calculateTotalsPage = !totalsPageItem.isSpacer;
      }

      //repository.addByKey(entity, entity.id);
      vrm.estimateDataAccess.addItem(entity.typeId, entity, method);
      const trackableChangeAdd = new TrackableChangeAddRecord(entity, ChangeMethod.Redo);
      this.trackableChangeHappened(trackableChangeAdd);

      if (this.viewState.viewRecTypeId === TypeId.EstimateItem) {
        this.viewState.refreshGrid(ViewTableRowsChangedReason.refreshSynchronous);
      }
    } else {
      // this is Undo
      if (isEstimateItem) {
        const estimateItem = uc.addedRecord as EstimateItem; //estimate.estimateItems.getById(uc.addedRecord.id);
        entity = estimateItem;

        calculateTotalsPage = estimateItem.hasTotalsPageTotalingValues;
      } else if (isTotalsPageItem) {
        const totalsPageItem =
          uc.addedRecord instanceof TotalsPageItem
            ? (uc.addedRecord as TotalsPageItem)
            : (uc.addedRecord as TotalsPageRowItem).totalsPageItem;
        entity = totalsPageItem;

        calculateTotalsPage = !totalsPageItem.isSpacer;
      }

      if (this.uiContextActiveComponent && this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        // selet the selection on the row we are about to delete
        this.viewState.setSelectionByRowIdAndFieldName(entity.id, '');
        // did it already
        restoreUIContext = false;
      }

      vrm.estimateDataAccess.deleteItem(entity.typeId, entity, method);

      const trackableChangeDelete = new TrackableChangeDeleteRecord(entity, ChangeMethod.Undo);
      this.trackableChangeHappened(trackableChangeDelete);

      if (this.uiContextActiveComponent && this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        this.viewState.removeGridRowsByIds([entity.id]);
      }
    }

    if (entity && this.uiContextActiveComponent && restoreUIContext) {
      if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        this.viewState.setSelectionByRowIdAndFieldName(entity.id, '');
      } else if (this.uiContextActiveComponent.component instanceof EstimateComponent) {
        if (isTotalsPageItem) {
          this.estimate.totalsPageItems.resetElementsArray(); // so that angular will refresh the manageTotalsPage table
          this.uiContextActiveComponent.component.focusedTotalsPageFieldName = '';
          this.uiContextActiveComponent.component.selectedTotalsPageItemId = entity.id;
        }
      }
    }

    if (calculateTotalsPage) {
      vrm.calculateTotalsPage();
    }

    return true;
  }

  public doUndoRedoDeleteChange(uc: UndoableChangeDeleteRecord, isRedo: boolean, uiContext: object): boolean {
    const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
    const estimate = vrm.viewRecParent as Estimate;
    const method = isRedo ? ChangeMethod.Redo : ChangeMethod.Undo;
    let calculateTotalsPage = false;
    let entity: EstimatingEntity;
    let repository: RepositoryById<EstimatingEntity>;
    let viewRecTypeId: string;
    let isEstimateItem = false;
    let isTotalsPageItem = false;
    let restoreUIContext = true;

    if (uc.deletedRecord instanceof EstimateItem) {
      isEstimateItem = true;
      repository = estimate.estimateItems;
      viewRecTypeId = TypeId.EstimateItem;
    } else if (uc.deletedRecord instanceof TotalsPageItem || uc.deletedRecord instanceof TotalsPageRowItem) {
      isTotalsPageItem = true;
      repository = estimate.totalsPageItems;
      viewRecTypeId = TypeId.TotalsPageRowItem;
    }

    if (isRedo) {
      if (isEstimateItem) {
        const estimateItem = repository.getById(uc.deletedRecord.id) as EstimateItem;
        entity = estimateItem;
        calculateTotalsPage = estimateItem.hasTotalsPageTotalingValues;
      } else if (isTotalsPageItem) {
        const totalsPageItem = repository.getById(uc.deletedRecord.id) as TotalsPageItem;
        entity = totalsPageItem;
        calculateTotalsPage = !totalsPageItem.isSpacer;
      }

      if (this.uiContextActiveComponent && this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        // select the selection on the row we are about to delete (easier to do the uiContext before the delete)
        this.viewState.setSelectionByRowIdAndFieldName(entity.id, '');
        // did it already
        restoreUIContext = false;
      }

      //repository.removeById(uc.deletedRecord.id);
      vrm.estimateDataAccess.deleteItem(entity.typeId, entity, method);

      const trackableChangeDelete = new TrackableChangeDeleteRecord(entity, ChangeMethod.Redo);
      this.trackableChangeHappened(trackableChangeDelete);

      if (this.viewState.viewRecTypeId === viewRecTypeId) {
        this.viewState.removeGridRowsByIds([uc.deletedRecord.id]);
      }
    } else {
      // this is Undo
      if (uc.deletedRecord instanceof EstimateItem) {
        const estimateItem = uc.deletedRecord as EstimateItem;
        entity = estimateItem;

        calculateTotalsPage = estimateItem.hasTotalsPageTotalingValues;
      } else if (isTotalsPageItem) {
        const totalsPageItem =
          uc.deletedRecord instanceof TotalsPageItem
            ? (uc.deletedRecord as TotalsPageItem)
            : (uc.deletedRecord as TotalsPageRowItem).totalsPageItem;
        entity = totalsPageItem;

        calculateTotalsPage = !totalsPageItem.isSpacer;
      }

      //repository.addByKey(entity, entity.id);
      vrm.estimateDataAccess.addItem(entity.typeId, entity, method);

      const trackableChangeAdd = new TrackableChangeAddRecord(entity, ChangeMethod.Undo);
      this.trackableChangeHappened(trackableChangeAdd);
    }

    if (this.viewState.viewRecTypeId == viewRecTypeId) {
      this.viewState.refreshGrid(ViewTableRowsChangedReason.refreshSynchronous);
    }

    if (restoreUIContext && this.uiContextActiveComponent) {
      if (this.uiContextActiveComponent.component instanceof SpreadsheetComponent) {
        this.viewState.setSelectionByRowIdAndFieldName(entity.id, '');
      } else if (this.uiContextActiveComponent.component instanceof EstimateComponent) {
        if (isTotalsPageItem) {
          this.estimate.totalsPageItems.resetElementsArray(); // so that angular will refresh the manageTotalsPage table
          this.uiContextActiveComponent.component.focusedTotalsPageFieldName = '';
          this.uiContextActiveComponent.component.selectedTotalsPageItemId = entity.id;
        }
      }
    }

    if (calculateTotalsPage) {
      vrm.calculateTotalsPage();
    }

    return true;
  }

  public applyUiContext(uiContext: { components: { component: any; data: any }[] }) {
    if (uiContext && uiContext.components.length > 0) {
      const component0 = uiContext.components[0];
      if (component0.component instanceof EstimateComponent) {
        const estimateComponent = uiContext.components[0].component as EstimateComponent;
        estimateComponent.showManageTotalsPage = false;
        if (uiContext.components.length > 1) {
          const component1 = uiContext.components[1];
          if (component1.component instanceof SpreadsheetComponent) {
            const currentViewId = this.viewState.getViewInfo()?.id;
            const newViewId = typeof uiContext.components[0].data == 'string' ? uiContext.components[0].data : '';
            if (currentViewId !== newViewId) {
              estimateComponent.changeView(newViewId, true);
            }

            this.uiContextActiveComponent = component1;
          } else if (component1.component instanceof ManageTotalsPageItemComponent) {
            const tpiId = component1.data;
            component0.component.selectedTotalsPageItemId = tpiId;
            component0.component.showManageTotalsPage = true;
            this.uiContextActiveComponent = component0;
          } else if (component1.component instanceof EstimateInfoComponent) {
            estimateComponent.onPanelTooblarItem('estimateInfo');
            this.uiContextActiveComponent = component1;
          }
        }
      }
    }
  }
}
