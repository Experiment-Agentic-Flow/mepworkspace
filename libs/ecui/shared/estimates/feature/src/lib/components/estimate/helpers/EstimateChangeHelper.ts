import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  FieldPath,
  FieldUtils,
  FormatParse,
  TrackableChangeUpdate,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,  
  ChangeModel,
  ChangeHelper,
  HistoryFieldChange,
  TrackableChange,
  TwineException,
} from '@hcworkspace/ecui/utils-common';
import {
  ChangeHistoryGroup,
  DataType,
  FieldInfo,
  ChangeType,
  ValueToText,
  ChangeMethod,
} from '@hcworkspace/ecui/utils-common-model';
import { EstimateItem } from '../../../data/EstimateItem';
import { Estimate } from '../../../data/Estimate';
import { TotalsPageItem } from '../../../data/totalspageitem';
import { WbsItem } from '../../../data/WbsItem';
import { Pass, PassValue } from '../../../data/pass';
import { CostItem } from '../../../data/CostItem';
import {
  ChangeHistoryRow,
  ChangeHistoryRowEntry,
  ChangeHistoryRowSection,
} from '@hcworkspace/ecui/utils-common-model';
import { TrackableChangeDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { EstimatingEntity, TwineRec } from '../../../data/TwineRec';
import { TotalsPageRowItem } from '../../../data/totalspagerowitem';
import { cloneDeep } from 'lodash';
import { ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';


// Helper class to handle Estimate and EstiatemItem change history so that EstimateComponent won't be more and more complicated

@Injectable({ providedIn: 'root' })
export class EstimateChangeHelper extends ChangeHelper {
  static passesByNumberKey = EstimateItem.nameof('passesByNumber');
  private levelText: string;
  private noneText: string;
  private defaultText: string;
  private resultText: string;
  private remarkText: string;
  private unassignedWbsText: string = '';
  private toText: string = '';
  private deletedItemText: string = '';
  private missingWbsText: string = '';
  private linkedToCanvas: string = '';

  //wbsChangeCodeName: string;
  //static readonly keyChangedEntityName = 'changedEntityName';
  //static readonly keyWbsChangeCodeName = 'wbsChangeCodeName';

  _estimate: Estimate;
  set estimate(value: Estimate) {
    this._estimate = value;

    if (this._estimate) {
      this.updateGroupFilters();
    }
  }

  get estimate(): Estimate {
    return this._estimate;
  }

  constructor(public translation: TranslocoService) {
    super(translation);
    this.languageChanged();
  }

  protected createGroups() {
    this.groups.push(new ChangeHistoryGroup('ch-ei', EstimateItem.typeId));
    this.groups.push(new ChangeHistoryGroup('ch-tpi', TotalsPageItem.typeId));
    this.groups.push(new ChangeHistoryGroup('ch-est', Estimate.typeId));
    this.groups.push(new ChangeHistoryGroup('ch-wbs', WbsItem.typeId));
    this.groups[0].canFilterByItem = true;
    this.groups[1].canFilterByItem = true;
    this.groups[3].canFilterByItem = true;
  }

  languageChanged() {
    super.languageChanged();
    this.levelText = this.translation.translate('wbsCreationWizard.defaultWbsTypeName', { value: '' });
    if (this.levelText) {
      this.levelText = this.levelText.trim();
    }

    this.noneText = this.translation.translate('emptyArray');
    this.defaultText = this.translation.translate('default');
    this.resultText = this.translation.translate('takeoffCalculator.quantityResult');
    this.remarkText = this.translation.translate('takeoffCalculator.passRemark');
    this.unassignedWbsText = this.translation.translate('wbsRow.Unassigned_Wbs');
    this.toText = this.translation.translate('changeHistory.to');
    this.deletedItemText = this.translation.translate('changeHistory.deletedItem');
    this.missingWbsText = this.translation.translate('changeHistory.missingWBS');
    this.linkedToCanvas = this.translation.translate('passes.linkedToCanvas');

    this.groups[0].displayName = this.translation.translate('changeHistory.item');
    this.groups[1].displayName = this.translation.translate('changeHistory.totalsPage');
    this.groups[2].displayName = this.translation.translate('changeHistory.estimate');
    this.groups[3].displayName = this.translation.translate('changeHistory.wbsItems');

    this.updateGroupFilters();
  }

  resetChanges() {
    this.changes.clear();
  }

  changeView(typeId: string) {
    // Reset since view may change selected item
    this.selectItems([], typeId);
    this.groups[0].visible = typeId === EstimateItem.typeId;
    this.groups[1].visible = typeId === TotalsPageItem.typeId || typeId === TotalsPageRowItem.typeId;
    this.groups[3].visible = typeId === WbsItem.typeId;

    this.viewChanged.emit(this.groups.map((g) => g.visible));
  }

  private updateGroupFilters() {
    this.groups.forEach((group) => {
      group.filters.clear();
      group.filters.push({ id: undefined, name: '' });
    });

    if (this.estimate) {
      this.estimate
        .getFieldInfosByTypeId(EstimateItem.typeId)
        .forEach((fieldInfo) =>
          this.groups[0].filters.push({ id: fieldInfo.fieldName, name: fieldInfo.fieldDisplayName })
        );

      this.estimate
        .getFieldInfosByTypeId(Estimate.typeId)
        .forEach((fieldInfo) =>
          this.groups[2].filters.push({ id: fieldInfo.fieldName, name: fieldInfo.fieldDisplayName })
        );

      this.estimate
        .getFieldInfosByTypeId(TotalsPageItem.typeId)
        .forEach((fieldInfo) =>
          this.groups[1].filters.push({ id: fieldInfo.fieldName, name: fieldInfo.fieldDisplayName })
        );

      this.estimate
        .getFieldInfosByTypeId(WbsItem.typeId)
        .forEach((fieldInfo) =>
          this.groups[3].filters.push({ id: fieldInfo.fieldName, name: fieldInfo.fieldDisplayName })
        );
    }
  }

  private formatChangeType(cm: ChangeModel): string {
    const type = cm.changeType.toString();
    const key = type[0].toLowerCase() + type.substring(1);
    return this.translation.translate('changeHistoryChangeType.' + key);
  }

  formatChangeMethod(cm: ChangeModel): string {
    const method = cm.changeMethod.toString();
    const key = method[0].toLowerCase() + method.substring(1);
    return this.translation.translate('changeHistoryChangeMethod.' + key);
  }

  // 1. takeoffQuantity -> Takeoff Quantity
  // 2. wbsItemsByCode.UniFormat_3#UniFormat.code -> UniFormat: UniFormat 3 Code
  private getFieldInfo(fieldName: string, objectTypeId: string): FieldInfo {
    if (objectTypeId === EstimateItem.typeId && this.estimate) {
      // Just use estimate's for latest change instead of caching it
      let fi = this.estimate
        .getFieldInfosByTypeId(EstimateItem.typeId)
        .firstOrDefault((fi) => fi.fieldName === fieldName);
      // Extra for imageName, memo and notes
      if (!fi) {
        switch (fieldName) {
          case 'imageName':
            fi = new FieldInfo(
              fieldName,
              this.translation.translate('estimates.estimate.itemExplorer.image'),
              DataType.String
            );
            break;
          case 'memo':
            fi = new FieldInfo(fieldName, this.translation.translate('costLibrary.memo'), DataType.String);
            break;
          case 'note':
            fi = new FieldInfo(
              fieldName,
              this.translation.translate('estimates.estimate.itemExplorer.notes'),
              DataType.String
            );
            break;
        }
      }
      return fi;
    } else if (objectTypeId === Estimate.typeId || objectTypeId === WbsItem.typeId) {
      const fi = this.estimate.getFieldInfosByTypeId(objectTypeId).firstOrDefault((fi) => fi.fieldName === fieldName);
      return fi;
    } else if (objectTypeId === TotalsPageItem.typeId) {
      // Sigh!
      // DVR - yeah, this is a super annoying one, must come up with a cleaner solution someday
      if (fieldName === 'applyToMarkupsAndTotals[0]') {
        fieldName = 'applyToMarkupsAndTotals';
      }

      let fi = this.estimate
        .getFieldInfosByTypeId(TotalsPageItem.typeId)
        .firstOrDefault((fi) => fi.fieldName === fieldName);
      if (fi) {
        if (fieldName === 'applyToMarkupsAndTotals') {
          fi = this.cloneFieldInfoWithMap(fi, this.createApplyToValuesToTextMap());
        } else if (fieldName === 'restrictToCostTypes') {
          fi = this.cloneFieldInfoWithMap(fi, this.createCostTypeValuesToTextMap());
        }
      }

      if (!fi) {
        switch (fieldName) {
          case 'order':
            fi = new FieldInfo(
              fieldName,
              this.translation.translate('fieldDisplayNames.totalsPageItem.order'),
              DataType.Number
            );
            break;
          case 'isDeleted':
            fi = new FieldInfo(
              fieldName,
              this.translation.translate('fieldDisplayNames.totalsPageItem.isDeleted'),
              DataType.Boolean
            );
            break;
        }
      }
      return fi;
    }
  }

  cloneFieldInfoWithMap(fi: FieldInfo, map: ValueToText[]): FieldInfo {
    let fiMap = new FieldInfo(fi.fieldName, fi.fieldDisplayName, fi.dataType);
    Object.assign(fiMap, fi);
    fiMap.valueToTextMap = map;
    return fiMap;
  }

  createApplyToValuesToTextMap() {
    const defaultText = this.translation.translate('default');

    const map: ValueToText[] = [];

    map.push(new ValueToText(undefined, this.deletedItemText));
    map.push(new ValueToText('', defaultText));
    // Just use all since Manage Totals Page also includes inactive ones
    //all.filter(tpi => tpi.active && (tpi.isMarkup || tpi.isSubtotal)
    const all = this.estimate.totalsPageItems.getAll().sort((a, b) => a.order - b.order);

    let index = 1;
    all.forEach((tpi) => {
      map.push(new ValueToText(tpi.id, index + ' ' + tpi.name));
      ++index;
    });

    return map;
  }

  createCostTypeValuesToTextMap() {
    const costTypes: { code: string; name: string }[] = this.estimate.costTypes.getAll();
    const map: ValueToText[] = [];
    costTypes.forEach((ct) => map.push(new ValueToText(ct.code, ct.name)));
    return map;
  }

  private initFieldChange(fc: HistoryFieldChange, typeId: string) {
    const fi = this.getFieldInfo(fc.fieldName, typeId);
    if (fi) {
      fc.fieldDisplayName = fi.fieldDisplayName;
      fc.dataType = fi.dataType;
      fc.valueToTextMap = fi.valueToTextMap;
      fc.emptyArrayHandler = () => this.noneText;
      if (typeId === TotalsPageItem.typeId && fc.fieldName === TotalsPageItem.nameof('applyToMarkupsAndTotals')) {
        fc.emptyArrayHandler = () => this.defaultText;
      }
      this.initHandlers(fc, typeId);
    }
  }

  initHandlers(fc: HistoryFieldChange, typeId: string) {
    if (typeId === EstimateItem.typeId) {
      fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
        return this.estimateItemObjectHandler(fc, value, first);
      };

      if (EstimateItem.isWbsItemFieldName(fc.fieldName)) {
        fc.fieldDisplayName = FieldUtils.shortenWbsFieldDisplayName(fc.fieldDisplayName, this.levelText);
      }
    } else if (typeId === TotalsPageItem.typeId) {
      fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
        return this.totalsPageItemObjectHandler(fc, value, first);
      };
      // the formatValue() code in HistoryFieldChange now handles empty arrays without having to special case it.
      //if (fc.fieldName === 'restrictToCostTypes') {
      //   if (fc.fromValue.length === 0) {
      //     fc.fromValue = this.translation.translate('estimates.estimate.addEstimateItem.none');
      //   } else if (fc.toValue.length === 0) {
      //     fc.toValue = this.translation.translate('estimates.estimate.addEstimateItem.none');
      //   }
      //}
      //   else if (fc.fieldName.startsWith('applyToMarkupsAndTotals')) {
      //     // Change to String since it's no longer Array
      //     fc.dataType = DataType.String;
      //   }
    }
  }

  // For CM UI RAD only
  toChangeModel(userId: string, userName: string, origin: TrackableChange): ChangeModel {
    // Clone it first since propToChangeModel will delete wbsItemsByCode, causing problem for others
    const tc = cloneDeep(origin);
    const cm = new ChangeModel();
    cm.dateOfChange = new Date();
    cm.userId = userId;
    cm.userName = userName;
    cm.changeType = tc.changeType;
    cm.changeMethod = tc.changeMethod;
    cm.values = [];
    cm.changeTypeText = '';

    try {
      cm.changeTypeText = this.formatChangeType(cm);
      cm.changeMethodText = this.formatChangeMethod(cm);

      if (tc instanceof TrackableChangeUpdate) {
        const tcu = tc as TrackableChangeUpdate;

        cm.baseFieldName = tcu.baseChangeFieldName;
        cm.objectTypeId = tcu.typeIdOfRecord;
        cm.objectId = tcu.idOfRecord;

        this.propToChangeModel(tc.baseChangeFieldName, tcu, cm);
      } else if (tc instanceof TrackableChangeAddRecord) {
        const ca = tc as TrackableChangeAddRecord;
        const isEI = ca.addedRecord instanceof EstimateItem;
        cm.objectTypeId = isEI ? EstimateItem.typeId : TotalsPageItem.typeId;
        cm.objectId = ca.addedRecord.id;
        this.initAdded(cm.objectTypeId, ca.addedRecord, cm);
      } else if (tc instanceof TrackableChangeDeleteRecord) {
        const cd = tc as TrackableChangeDeleteRecord;
        const isEI = cd.deletedRecord instanceof EstimateItem;
        cm.objectTypeId = isEI ? EstimateItem.typeId : TotalsPageItem.typeId;
        cm.objectId = cd.deletedRecord.id;
        this.initDeleted(cm.objectTypeId, cd.deletedRecord, cm);
      }
    } catch (error) {
      TwineException.logException('changemodel creation failed:' + JSON.stringify(error), true);
    }

    return cm;
  }

  private isNeverShowFieldName(fieldName: string): boolean {
    return (
      fieldName === FieldPath.nameof<EstimatingEntity>('id') ||
      fieldName.endsWith('Id') ||
      fieldName === FieldPath.nameof<EstimatingEntity>('order')
    );
  }

  private isDefaultEstimateItemValue(fieldName: string, value: any): boolean {
    if (fieldName === EstimateItem.nameof('takeoffQuantityMultiplier')) return value === 1;

    return !value;
  }

  private initAdded(typeId: string, addedRecord: object, cm: ChangeModel) {
    // For Add changes, we could store initial values for the record (non-zero non-blank non-false values) and those could be displayed.
    // Selected ones for now since some props are composite objects
    let fieldNames: string[] = [];
    if (typeId == EstimateItem.typeId) {
      const estimateItem = addedRecord as EstimateItem;
      Object.setPrototypeOf(estimateItem, EstimateItem.prototype);
      estimateItem.defaultObjectKeys().forEach((key) => {
        const value = estimateItem.getFieldValue(key);
        if (!this.isDefaultEstimateItemValue(key, value) && !this.isNeverShowFieldName(key) && !Array.isArray(value)) {
          fieldNames.push(key);
        }
      });
    } else if (typeId == TotalsPageItem.typeId) {
      const tpi = addedRecord as TotalsPageItem;
      Object.setPrototypeOf(tpi, TotalsPageItem.prototype);
      tpi.defaultObjectKeys().forEach((key) => {
        const value = tpi.getFieldValue(key);
        if (key === TotalsPageItem.nameof('id') || key.endsWith('Id') || key === TotalsPageItem.nameof('order')) {
          //skip
        } else if (
          key === TotalsPageItem.nameof('type') ||
          (key === TotalsPageItem.nameof('calcType') && tpi.isMarkup)
        ) {
          fieldNames.push(key);
        } else if (key === TotalsPageItem.nameof('active')) {
          if (!tpi.active) fieldNames.push(key);
        } else if (value) {
          if (!Array.isArray(value)) fieldNames.push(key);
          else if (value.length > 0) fieldNames.push(key);
        }
      });
    }

    fieldNames.forEach((key) => {
      const initialValue =
        addedRecord instanceof TwineRec
          ? addedRecord.getFieldValue(key)
          : FieldPath.getValueFromPropertyPath(addedRecord, key);
      if (key === EstimateChangeHelper.passesByNumberKey && typeId == EstimateItem.typeId) {
        key = EstimateItem.nameof('numberOfPasses');
        const passesCount = initialValue ? Object.keys(initialValue).length : 0;
        const fc = this.createHistoryFieldChange(key, cm.objectTypeId, passesCount, undefined);
        this.initFieldChange(fc, cm.objectTypeId);
        cm.values.push(fc);
      } else {
        const fc = this.createHistoryFieldChange(key, cm.objectTypeId, initialValue, undefined);
        this.initFieldChange(fc, cm.objectTypeId);
        cm.values.push(fc);
      }
    });
  }

  private initDeleted(typeId: string, deletedRecord: object, cm: ChangeModel) {
    let fieldName = '';
    if (typeId === EstimateItem.typeId) fieldName = EstimateItem.nameof('description');
    else if (typeId === TotalsPageItem.typeId) fieldName = TotalsPageItem.nameof('name');

    // I don't think we need an "value" here
    //   const fc = this.createHistoryFieldChange(fieldName, cm.objectTypeId, deletedRecord[fieldName], undefined);
    //   this.initFieldChange(fc, cm.objectTypeId);
    //   cm.values.push(fc);
  }

  toChangeModelFromDto(estimate: Estimate, dto: TrackableChangeDto): ChangeModel {
    const cm = EstimateChangeHelper.fromDto(dto);
    cm.changeTypeText = this.formatChangeType(cm);
    cm.changeMethodText = this.formatChangeMethod(cm);
    // TODO: Delete when all TCU bugs are fixed:)
    //console.log("DW dto", dto)

    if (!!dto.addedRecord) {
      this.initAdded(dto.typeIdOfRecord, dto.addedRecord, cm);
    } else if (!!dto.deletedRecord) {
      this.initDeleted(dto.typeIdOfRecord, dto.deletedRecord, cm);
    } else {
      // Reset
      //this.wbsChangeCodeName = undefined;

      // Parse some stringified fields
      EstimateChangeHelper.parseStringifiedFields(estimate, dto);
      // And handle some special ones
      // let key = EstimateChangeHelper.keyWbsChangeCodeName;
      // if (dto.toValues.hasOwnProperty(key)) {
      //   // Backup before delete it
      //   this.wbsChangeCodeName = dto.toValues[key];
      //   delete dto.toValues[key];
      // }
      // key = EstimateChangeHelper.keyChangedEntityName;
      // if (dto.toValues.hasOwnProperty(key)) {
      //   // Store it in CM before delete it
      //   cm.changedEntityName = dto.toValues[key];
      //   delete dto.toValues[key];
      // }

      const wbsItemsByCodeKey = EstimateItem.nameof('wbsItemsByCode');
      [dto.fromValues[wbsItemsByCodeKey], dto.toValues[wbsItemsByCodeKey]].forEach((wbsItemsByCode) => {
        if (wbsItemsByCode) {
          Object.keys(wbsItemsByCode).forEach((wbsTypeCode) => {
            const wbsItemObject = wbsItemsByCode[wbsTypeCode];
            Object.setPrototypeOf(wbsItemObject, WbsItem.prototype);
            wbsItemObject.estimate = estimate;
            wbsItemObject.wbsType = estimate.wbsTypes.getById(wbsItemObject.wbsTypeId);
          });
        }
      });

      const conditionsKey = TotalsPageItem.nameof('conditions');
      [dto.fromValues[conditionsKey], dto.toValues[conditionsKey]].forEach((conditionObjects) => {
        if (conditionObjects && Array.isArray(conditionObjects) && conditionObjects.length) {
          conditionObjects.forEach((conditionObject) => {
            Object.setPrototypeOf(conditionObject, ViewConditionInfo.prototype);
          });
        }
      });

      const passKey = 'pass';
      if (dto.fromValues[passKey]) {
        let estimateItem = estimate.estimateItems.getById(dto.idOfRecord);
        let pass = dto.fromValues[passKey] as Pass;
        let result = pass.result as PassValue;
        let values = pass.values as PassValue[];

        Object.setPrototypeOf(pass, Pass.prototype);

        if (result) Object.setPrototypeOf(result, PassValue.prototype);

        if (values && Array.isArray(values))
          values.forEach((value) => {
            Object.setPrototypeOf(value, PassValue.prototype);
          });
      }

      if (
        dto.fromValues[EstimateChangeHelper.passesByNumberKey] ||
        dto.toValues[EstimateChangeHelper.passesByNumberKey]
      ) {
        let fromPasses = dto.fromValues[EstimateChangeHelper.passesByNumberKey] as {
          [passNumberAsString: string]: Pass;
        };
        let toPasses = dto.toValues[EstimateChangeHelper.passesByNumberKey] as { [passNumberAsString: string]: Pass };
        let passes = [];
        if (fromPasses) passes = Object.values(fromPasses);
        if (toPasses) passes = [...passes, ...Object.values(toPasses)];

        Object.values(passes).forEach((pass) => {
          let result = pass.result as PassValue;
          let values = pass.values as PassValue[];

          Object.setPrototypeOf(pass, Pass.prototype);

          if (result) Object.setPrototypeOf(result, PassValue.prototype);

          if (values && Array.isArray(values))
            values.forEach((value) => {
              Object.setPrototypeOf(value, PassValue.prototype);
            });
        });
      }

      this.propToChangeModel(dto.baseChangeFieldName, dto, cm);
    }

    return cm;
  }

  static stringifyFields(trackableChangeUpdate: TrackableChangeUpdate) {
    let keys: string[];
    if (trackableChangeUpdate.typeIdOfRecord === EstimateItem.typeId) {
      keys = [
        EstimateItem.nameof('costItemsByCode'),
        EstimateItem.nameof('wbsItemsByCode'),
        EstimateItem.nameof('passesByNumber'),
      ];
    } else if (trackableChangeUpdate.typeIdOfRecord === TotalsPageItem.typeId || trackableChangeUpdate.typeIdOfRecord === TotalsPageRowItem.typeId) {
      keys = ['restrictToCostTypes', 'applyToMarkupsAndTotals', 'conditions'];
    }
    if (keys) {
      keys.forEach((key) => {
        if (trackableChangeUpdate.fromValues.hasOwnProperty(key)) {
          trackableChangeUpdate.fromValues[key] = JSON.stringify(trackableChangeUpdate.fromValues[key]);
        }
        if (trackableChangeUpdate.toValues.hasOwnProperty(key)) {
          trackableChangeUpdate.toValues[key] = JSON.stringify(trackableChangeUpdate.toValues[key]);
        }
      });
    }
  }

  private static parseStringifiedFields(estimate: Estimate, dto: TrackableChangeDto) {
    if (dto.typeIdOfRecord === EstimateItem.typeId) {
      const keys = [
        EstimateItem.nameof('costItemsByCode'),
        EstimateItem.nameof('wbsItemsByCode'),
        EstimateItem.nameof('passesByNumber'),
      ];
      keys.forEach((key) => {
        let value = dto.fromValues[key];
        if (value && typeof value === 'string') {
          dto.fromValues[key] = JSON.parse(value);
        }

        value = dto.toValues[key];
        if (value && typeof value === 'string') {
          dto.toValues[key] = JSON.parse(value);
        }
      });
    } else {
      // UI makes applyToMarkupsAndTotals=$index + ' ' + $name. Although Net Costs and Grand Total are always there, others may not (deleted) and indices changes.
      // Plus TCU doesn't store updated TPI, so we store display texts instead (reflecting TPIs at the moment of change)
      //let hasApplyToMarkupsAndTotals = false;
      const keyApply = 'applyToMarkupsAndTotals';

      // Parse arrays as usual
      ['restrictToCostTypes', keyApply, 'conditions'].forEach((key) => {
        let value = dto.fromValues[key];
        if (value && typeof value === 'string') {
          dto.fromValues[key] = JSON.parse(value);
          // if (key === keyApply)
          //   hasApplyToMarkupsAndTotals = true;
        }
        value = dto.toValues[key];
        if (value && typeof value === 'string') {
          dto.toValues[key] = JSON.parse(value);
          // if (key === keyApply)
          //   hasApplyToMarkupsAndTotals = true;
        }
      });

      // if (hasApplyToMarkupsAndTotals) {
      //   const key = 'applyToMarkupsAndTotalsText';
      //   let value = dto.fromValues[key];
      //   if (value) {
      //     // Just replace string[] w/ string and delete applyToMarkupsAndTotalsText
      //     dto.fromValues[keyApply] = value;
      //     delete dto.fromValues[key];
      //   }
      //   value = dto.toValues[key];
      //   if (value) {
      //     dto.toValues[keyApply] = value;
      //     delete dto.toValues[key];
      //   }
      //}
    }
  }

  static beforeUpdateItem(tcu: TrackableChangeUpdate, estimateItem: EstimateItem) {
    //const startFrom = JSON.stringify(tcu.fromValues);
    //const startTo = JSON.stringify(tcu.toValues);
    // DVR: Commented out  this code because we handle formulaId/formulaName elsewhere - the trackableUpdate will always
    // hold both the formulaId and the formulaName, and the service only needs to store the id in the db, but haveing the name
    // as part of the history allows better display for the user.

    // const key = EstimateItem.nameof('formulaId');
    // if (tcu.fromValues.hasOwnProperty(key)) {
    //   // Replace it w/ formulaName
    //   const all = estimateItem.estimate.formulaRepository.getAll();
    //   const f1 = all.firstOrDefault(f => f.id === tcu.fromValues[key]);
    //   const f2 = all.firstOrDefault(f => f.id === tcu.toValues[key]);
    //   const name1 = f1? f1.name : '';
    //   const name2 = f2? f2.name : '';

    //   delete tcu.fromValues[key];
    //   delete tcu.toValues[key];
    //   tcu.addFieldChange(EstimateItem.nameof('formulaName'), name1, name2);

    //   if (tcu.baseChangeFieldName === key && Object.keys(tcu.fromValues).length == 1) {
    //     tcu.baseChangeFieldName = 'formulaName';
    //   }
    // }
    // Does it have costItemsByCode.$costType.flags? If yes, convert flags to conversionUnit
    if (tcu.fromValues.costItemsByCode) {
      Object.keys(tcu.fromValues.costItemsByCode).forEach((ciKey) => {
        let costItem = tcu.fromValues.costItemsByCode[ciKey] as CostItem;

        if (costItem && costItem.hasOwnProperty('flags')) {
          costItem.conversionUnit = costItem.flags ? ConversionUnitKey.QtyPerTime : ConversionUnitKey.TimePerQty;
          delete costItem.flags;
        }

        if (!costItem) {
          delete tcu.fromValues.costItemsByCode[ciKey];
        }
      });
    }

    if (tcu.toValues.costItemsByCode) {
      Object.keys(tcu.toValues.costItemsByCode).forEach((ciKey) => {
        let costItem = tcu.toValues.costItemsByCode[ciKey] as CostItem;
        let costItemEstimateItem = estimateItem.costItemsByCode[ciKey];

        if (costItem && costItem.hasOwnProperty('flags')) {
          costItem.conversionUnit = costItem.flags ? ConversionUnitKey.QtyPerTime : ConversionUnitKey.TimePerQty;
          delete costItem.flags;
        }

        // catch removal of cost item
        if (
          !costItem ||
          (CostItem.isCostItemEmpty(costItem) && costItemEstimateItem && CostItem.isCostItemEmpty(costItemEstimateItem))
        ) {
          delete tcu.toValues.costItemsByCode[ciKey];
        }
      });
    }

    // catch empty objects

    if (tcu.fromValues.costItemsByCode && Object.keys(tcu.fromValues.costItemsByCode).length === 0) {
      delete tcu.fromValues.costItemsByCode;
    }
    if (tcu.toValues.costItemsByCode && Object.keys(tcu.toValues.costItemsByCode).length === 0) {
      delete tcu.toValues.costItemsByCode;
    }

    if (tcu.fromValues.wbsItemsByCode) {
      Object.keys(tcu.fromValues.wbsItemsByCode).forEach((wbsTypeCode) => {
        const wbsItem = tcu.fromValues.wbsItemsByCode[wbsTypeCode];
        if (!wbsItem || wbsItem.isUnassignedWbsItem) {
          delete tcu.fromValues.wbsItemsByCode[wbsTypeCode];
        } else {
          tcu.fromValues.wbsItemsByCode[wbsTypeCode] = wbsItem.toDto();
        }
      });
    }

    if (tcu.toValues.wbsItemsByCode) {
      Object.keys(tcu.toValues.wbsItemsByCode).forEach((wbsTypeCode) => {
        const wbsItem = tcu.toValues.wbsItemsByCode[wbsTypeCode];
        if (!wbsItem || wbsItem.isUnassignedWbsItem) {
          delete tcu.toValues.wbsItemsByCode[wbsTypeCode];
        } else {
          tcu.toValues.wbsItemsByCode[wbsTypeCode] = wbsItem.toDto();
        }
      });
    }

    // catch empty objects

    if (tcu.fromValues.wbsItemsByCode && Object.keys(tcu.fromValues.wbsItemsByCode).length === 0) {
      delete tcu.fromValues.wbsItemsByCode;
    }
    if (tcu.toValues.wbsItemsByCode && Object.keys(tcu.toValues.wbsItemsByCode).length === 0) {
      delete tcu.toValues.wbsItemsByCode;
    }

    //const endFrom = JSON.stringify(tcu.fromValues);
    //const endTo = JSON.stringify(tcu.toValues);
    //
    // if (startFrom !== endFrom || startTo !== endTo) {
    //   console.log(" -------- beforeUpdateItem ----------")
    //   if (startFrom !== endFrom) {
    //     console.log("start, from: " + startFrom);
    //     console.log("end, from: " + endFrom);
    //   }
    //   if (startTo !== endTo) {
    //     console.log("start, to: " + startTo);
    //     console.log("end, to: " + endTo);
    //   }
    // }
  }

  // TODO: Delete
  handleTotalsPageChange(
    fieldName: string,
    trackableChangeUpdate: TrackableChangeUpdate,
    totalsPageItem: TotalsPageItem
  ) {
    //   if (fieldName === FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals')) {
    //     this.handleApplyMarkups(trackableChangeUpdate);
    //   }
    //   else if (fieldName !== FieldPath.nameof<TotalsPageItem>('name')) {
    //     // In case of multiple updates of same prop, stores TPI's name as reference for UI to tell which is which
    //     trackableChangeUpdate.toValues[EstimateChangeHelper.keyChangedEntityName] = totalsPageItem.name;
    //   }
  }

  // handleApplyMarkups(trackableChangeUpdate: TrackableChangeUpdate) {
  //   let key = 'applyToMarkupsAndTotals';
  //   const fromApply = trackableChangeUpdate.fromValues[key];
  //   const toApply = trackableChangeUpdate.toValues[key];
  //   const fromId = fromApply.length? fromApply[0] : '';
  //   const toId = toApply.length? toApply[0] : '';
  //   const texts = this.getApplyToTexts(fromId, toId);

  //   // It may receive the change twice, so store from/to texts separately
  //   key = 'applyToMarkupsAndTotalsText';
  //   trackableChangeUpdate.fromValues[key] = texts[0];
  //   trackableChangeUpdate.toValues[key] = texts[1];
  // }

  // private getApplyToTexts(fromId: string, toId: string) {
  //   const defaultText = this.translation.translate('default');
  //   // Just use all since Manage Totals Page also includes inactive ones
  //   //all.filter(tpi => tpi.active && (tpi.isMarkup || tpi.isSubtotal)
  //   const all = this.estimate.totalsPageItems.getAll().sort((a, b) => a.order - b.order);

  //   const fromText = fromId.length? this.getApplyToText(fromId, all) : defaultText;
  //   const toText = toId.length? this.getApplyToText(toId, all) : defaultText;
  //   return [fromText, toText];
  // }

  // private getApplyToText(id: string, items: TotalsPageItem[]): string {
  //   const index = items.findIndex(tpi => tpi.id === id);
  //   return `${index + 1} ${items[index].name}`;
  // }

  private static fromDto(dto: TrackableChangeDto): ChangeModel {
    const cm = new ChangeModel();
    cm.id = dto.id;
    EstimateChangeHelper.fixDto(dto, cm);

    cm.userId = dto.userId;
    cm.userName = dto.userName;
    cm.changeType = dto.changeType;
    cm.changeMethod = dto.changeMethod;
    cm.changeTypeText = dto.changeTypeName;
    cm.objectId = dto.idOfRecord;
    cm.objectTypeId = dto.typeIdOfRecord;
    cm.baseFieldName = dto.baseChangeFieldName;
    cm.values = [];
    // TODO: baseItemId when needed
    return cm;
  }

  static fixDto(dto: TrackableChangeDto, cm: ChangeModel) {
    if (typeof dto.timeStamp === 'string') {
      // For some reason, server returns it as string
      cm.dateOfChange = new Date(Date.parse('' + dto.timeStamp));
    } else {
      cm.dateOfChange = dto.timeStamp;
    }
    if (typeof dto.changeType === 'number') {
      switch (dto.changeType) {
        case 1:
          dto.changeType = ChangeType.Update;
          break;
        case 2:
          dto.changeType = ChangeType.Add;
          break;
        default:
          dto.changeType = ChangeType.Delete;
          break;
      }
    }
  }

  private checkMissingWbs(fc: HistoryFieldChange, wbsItem: WbsItem) {
    if (wbsItem instanceof WbsItem && EstimateItem.isWbsItemFieldName(fc.fieldDisplayName)) {
      let wbsType =
        this.estimate && this.estimate.wbsTypes ? this.estimate.wbsTypes.getById(wbsItem.wbsTypeId) : undefined;
      if (!wbsType) {
        let fixUp = this.missingWbsText;
        let parts = EstimateItem.getAndSplitWbsItemFieldName(fc.fieldDisplayName);
        let typeNameNoUnderscores = parts[1].replace(/_/g, ' ');

        parts = typeNameNoUnderscores.split('#');
        if (parts.length === 2) {
          fixUp += ' - ' + parts[1] + ': ' + parts[0];
        } else if (parts.length === 1) {
          fixUp += ' - ' + parts[0];
        }

        fc.fieldDisplayName = fixUp;
      }
    }
  }

  private wbsItemsByCodeToChangeModel(baseFieldName: string, fromValue: any, toValue: any, cm: ChangeModel) {
    // Note from DVR: updated this to account for unassigned and also for the fact that wbsItems do not always have codes.
    if (fromValue) {
      Object.keys(fromValue).forEach((key) => {
        const fromWbsItem = fromValue[key];
        const toWbsItem = toValue ? toValue[key] : undefined;
        const fieldName = EstimateItem.composeWbsItemFieldName(key);
        if (baseFieldName != fieldName) {
          // we will use the path to the wbsitem, not the path to is code or name
          const fc = this.createHistoryFieldChange(fieldName, cm.objectTypeId, fromWbsItem, toWbsItem);
          this.initFieldChange(fc, cm.objectTypeId);
          fc.dataType = DataType.Object;
          this.checkMissingWbs(fc, fromWbsItem);
          cm.values.push(fc);
        }
      });
    } else if (toValue) {
      Object.keys(toValue).forEach((key) => {
        const toWbsItem = toValue[key];
        const fromWbsItem = undefined;
        const fieldName = EstimateItem.composeWbsItemFieldName(key);
        if (baseFieldName != fieldName) {
          // we will use the path to the wbsitem, not the path to is code or name
          const fc = this.createHistoryFieldChange(fieldName, cm.objectTypeId, fromWbsItem, toWbsItem);
          fc.dataType = DataType.Object;
          this.initFieldChange(fc, cm.objectTypeId);
          this.checkMissingWbs(fc, toWbsItem);
          cm.values.push(fc);
        }
      });
    }
  }

  private propToChangeModel(
    baseFieldName: string,
    tcu: { typeIdOfRecord: string; fromValues: { [fieldName: string]: any }; toValues: { [fieldName: string]: any } },
    cm: ChangeModel
  ) {
    const maxPathDepth = 5;
    const isWbsItem = tcu.typeIdOfRecord == EstimateItem.typeId && EstimateItem.isWbsItemFieldName(baseFieldName);

    if (isWbsItem) {
      baseFieldName = FieldPath.getPartialObjectPath(baseFieldName, 2);
    }

    if (baseFieldName) {
      const fromValue = FieldPath.getValueFromPropertyPath(tcu.fromValues, baseFieldName);
      const toValue = FieldPath.getValueFromPropertyPath(tcu.toValues, baseFieldName);
      const fc = this.createHistoryFieldChange(baseFieldName, cm.objectTypeId, fromValue, toValue);
      this.initFieldChange(fc, cm.objectTypeId);
      if (isWbsItem) {
        this.checkMissingWbs(fc, fromValue ?? toValue);
      }
      cm.values.push(fc);
    }

    if (cm.objectTypeId === EstimateItem.typeId) {
      const wbsTypeByCodeKey = FieldPath.nameof<EstimateItem>('wbsItemsByCode');
      const wbsItemsByCodeFrom = tcu.fromValues[wbsTypeByCodeKey];
      const wbsItemsByCodeTo = tcu.toValues[wbsTypeByCodeKey];
      // wbsItemsByCode may have too many props, hence deleting them and then add some back
      if (wbsItemsByCodeFrom) {
        delete tcu.fromValues[wbsTypeByCodeKey];
      }
      if (wbsItemsByCodeTo) {
        delete tcu.toValues[wbsTypeByCodeKey];
      }
      if (wbsItemsByCodeFrom || wbsItemsByCodeTo) {
        this.wbsItemsByCodeToChangeModel(baseFieldName, wbsItemsByCodeFrom, wbsItemsByCodeTo, cm);
      }
    }

    const fromPaths = FieldPath.getPropertyPathsFromObject(tcu.fromValues, maxPathDepth);
    const toPaths = FieldPath.getPropertyPathsFromObject(tcu.toValues, maxPathDepth);
    const paths = FieldPath.combinePathArrays(fromPaths, toPaths);

    paths.forEach((path) => {
      if (path != baseFieldName) {
        if (tcu.typeIdOfRecord == EstimateItem.typeId && path.startsWith('pass.')) {
          let pass = tcu.toValues['pass'] as Pass;
          if (path == 'pass.values') {
            let index = 0;
            pass.values.forEach((pv) => {
              let fc = new HistoryFieldChange(
                {
                  fieldName: this.makeArrayPath('pass.values', index),
                  fieldDisplayName: pv.name,
                  dataType: DataType.Object,
                  valueToTextMap: undefined,
                  format: undefined,
                },
                pv,
                undefined
              );
              fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
                return this.estimateItemObjectHandler(fc, value, first);
              };
              cm.values.push(fc);
            });
          } else if (path === 'pass.result.name') {
            let result = pass.result;
            let fc = new HistoryFieldChange(
              {
                fieldName: 'pass.result',
                fieldDisplayName: this.resultText,
                dataType: DataType.Object,
                valueToTextMap: undefined,
                format: undefined,
              },
              result,
              undefined
            );
            fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
              return this.estimateItemObjectHandler(fc, value, first);
            };
            cm.values.push(fc);
          }
        } else if (
          tcu.typeIdOfRecord == EstimateItem.typeId &&
          path.startsWith(EstimateChangeHelper.passesByNumberKey + '.')
        ) {
          const fromValues = tcu.fromValues[EstimateChangeHelper.passesByNumberKey];
          const toValues = tcu.toValues[EstimateChangeHelper.passesByNumberKey];
          const hasFrom = fromValues != undefined;
          const hasTo = toValues != undefined;
          const createPass = !hasFrom && hasTo;
          const replacePass = hasFrom && hasTo;
          const removePass = hasFrom && !hasTo;
          const allPassKeys = Object.keys({ ...(toValues ?? {}), ...(fromValues ?? {}) });

          allPassKeys.forEach((key) => {
            const valuesKey = FieldPath.nameof<Pass>('values');
            const resultKey = FieldPath.nameof<Pass>('result');
            const nameKey = FieldPath.nameof<PassValue>('name');
            const remarkKey = FieldPath.nameof<Pass>('remark');
            const fieldNameValues = FieldPath.makeObjectPath(EstimateChangeHelper.passesByNumberKey, key, valuesKey);
            const fieldNameResultName = FieldPath.makeObjectPath(
              EstimateChangeHelper.passesByNumberKey,
              key,
              resultKey,
              nameKey
            );
            const fieldNameRemark = FieldPath.makeObjectPath(EstimateChangeHelper.passesByNumberKey, key, remarkKey);

            if (path == fieldNameValues) {
              if (replacePass) {
                const toPass = toValues[key] as Pass;
                const fromPass = fromValues[key] as Pass;
                const toValueNames = toPass.values.map((pv) => pv.name);
                fromPass.values.forEach((pvFrom, index) => {
                  const pvTo = toPass.values.firstOrDefault((pv) => pvFrom.name == pv.name);
                  if (pvTo) toValueNames.remove(pvTo.name);

                  let fc = new HistoryFieldChange(
                    {
                      fieldName: this.makeArrayPath(fieldNameValues, index),
                      fieldDisplayName: pvFrom.name,
                      dataType: DataType.Object,
                      valueToTextMap: undefined,
                      format: undefined,
                    },
                    pvFrom,
                    pvTo
                  );
                  fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
                    return this.estimateItemObjectHandler(fc, value, first);
                  };
                  cm.values.push(fc);
                });
                // in case the pass values don't have identical names - unlikey, but be ready
                toValueNames.forEach((toValueName, index) => {
                  const pvTo = toPass.values.firstOrDefault((pv) => toValueName == pv.name);
                  let fc = new HistoryFieldChange(
                    {
                      fieldName: this.makeArrayPath(fieldNameValues, index),
                      fieldDisplayName: pvTo.name,
                      dataType: DataType.Object,
                      valueToTextMap: undefined,
                      format: undefined,
                    },
                    pvTo,
                    undefined
                  );
                  fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
                    return this.estimateItemObjectHandler(fc, value, first);
                  };
                  cm.values.push(fc);
                });
              } else if (createPass) {
                const toPass = toValues[key] as Pass;
                toPass.values.forEach((pvTo, index) => {
                  let fc = new HistoryFieldChange(
                    {
                      fieldName: this.makeArrayPath(fieldNameValues, index),
                      fieldDisplayName: pvTo.name,
                      dataType: DataType.Object,
                      valueToTextMap: undefined,
                      format: undefined,
                    },
                    pvTo,
                    undefined
                  );
                  fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
                    return this.estimateItemObjectHandler(fc, value, first);
                  };
                  cm.values.push(fc);
                });
              } else if (removePass) {
                const fromPass = fromValues[key] as Pass;
                // anything to do?
              }
            } else if (path === fieldNameResultName) {
              if (replacePass) {
                const fromPass = fromValues[key] as Pass;
                //const toPass = toValues[key] as Pass;
                const fieldNameResult = FieldPath.makeObjectPath(
                  EstimateChangeHelper.passesByNumberKey,
                  key,
                  resultKey
                );

                let fc = new HistoryFieldChange(
                  {
                    fieldName: fieldNameResult,
                    fieldDisplayName: this.resultText,
                    dataType: DataType.Number,
                    valueToTextMap: undefined,
                    format: undefined,
                  },
                  fromPass.passNumber,
                  undefined
                );
                //fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => { return this.estimateItemObjectHandler(fc, value, first)} ;
                cm.values.push(fc);
              } else if (createPass) {
                const toPass = toValues[key] as Pass;
                const fieldNameResult = FieldPath.makeObjectPath(
                  EstimateChangeHelper.passesByNumberKey,
                  key,
                  resultKey
                );
                let result = toPass.result;
                let fc = new HistoryFieldChange(
                  {
                    fieldName: fieldNameResult,
                    fieldDisplayName: this.resultText,
                    dataType: DataType.Object,
                    valueToTextMap: undefined,
                    format: undefined,
                  },
                  result,
                  undefined
                );
                fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
                  return this.estimateItemObjectHandler(fc, value, first);
                };
                cm.values.push(fc);
              } else if (removePass) {
                const fromPass = fromValues[key] as Pass;
                // anything to do?
              }
            } else if (path === fieldNameRemark) {
              if (replacePass) {
                const fromPass = fromValues[key] as Pass;
                const toPass = toValues[key] as Pass;

                let fc = new HistoryFieldChange(
                  {
                    fieldName: fieldNameRemark,
                    fieldDisplayName: this.resultText,
                    dataType: DataType.Object,
                    valueToTextMap: undefined,
                    format: undefined,
                  },
                  fromPass.remark,
                  toPass.remark
                );
                cm.values.push(fc);
              } else if (createPass) {
                const toPass = toValues[key] as Pass;
                let fc = new HistoryFieldChange(
                  {
                    fieldName: fieldNameRemark,
                    fieldDisplayName: this.resultText,
                    dataType: DataType.Object,
                    valueToTextMap: undefined,
                    format: undefined,
                  },
                  toPass.remark,
                  undefined
                );
                cm.values.push(fc);
              } else if (removePass) {
                const fromPass = fromValues[key] as Pass;
                // anything to do?
              }
            }
          });
        } else {
          const fromValueNonBase = FieldPath.getValueFromPropertyPath(tcu.fromValues, path);
          const toValueNonBase = FieldPath.getValueFromPropertyPath(tcu.toValues, path);
          const fc = this.createHistoryFieldChange(path, cm.objectTypeId, fromValueNonBase, toValueNonBase);
          this.initFieldChange(fc, cm.objectTypeId);
          cm.values.push(fc);
        }
      }
    });
  }

  estimateItemObjectHandler(fc: HistoryFieldChange, value: any, first = false): string {
    let text = '';
    if (EstimateItem.isWbsItemFieldName(fc.fieldName)) {
      if (value instanceof WbsItem || (value && (value.hasOwnProperty('code') || value.hasOwnProperty('name')))) {
        text = ((value.code || '') + ' ' + (value.name || '')).trim();
      }

      if (!text.trim()) { 
        text = this.unassignedWbsText;
      }

      text = '"' + text + '"';
    } else if (value instanceof PassValue) {
      text = FormatParse.getFormattedNumberText(value.value, 'V4:S+:Z+');
      if (value.unit) {
        text += ' ' + value.unit;
      }
      
      if (value.annotationId) {
        text += ' ' + this.linkedToCanvas;
      }
    }
    return text;
  }

  totalsPageItemObjectHandler(fc: HistoryFieldChange, value: any, first = false): string {
    let text = '';
    // Can't check type here since value is just an object, so check criteria prop instead or find a better way (to stringify)
    if (value instanceof ViewConditionInfo) {
      //if (value && value.hasOwnProperty('criteria')) {
      // TODO need to work on this
      //text = '"' + value.fieldDisplayName + " criteria" + value.criteria + "  " + value.value + '"';
      text = '"' + value.toString(first, this.translation) + '"';
    }
    return text;
  }

  private createHistoryFieldChange(
    fieldName: string,
    typeId: string,
    fromValue: any,
    toValue: any
  ): HistoryFieldChange {
    let fi = this.getFieldInfo(fieldName, typeId);

    // survive testing
    if (!fi) {
      fi = new FieldInfo(fieldName, fieldName, DataType.Object);
    }
    const fc = new HistoryFieldChange(fi, fromValue, toValue);

    if (typeId === EstimateItem.typeId) {
      fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
        return this.estimateItemObjectHandler(fc, value, first);
      };
      if (EstimateItem.isWbsItemFieldName(fc.fieldName)) {
        fc.fieldDisplayName = FieldUtils.shortenWbsFieldDisplayName(fc.fieldDisplayName, this.levelText);
      }
    } else if (typeId === TotalsPageItem.typeId) {
      fc.objectHandler = (fc: HistoryFieldChange, value: any, first?: boolean) => {
        return this.totalsPageItemObjectHandler(fc, value, first);
      };
    }

    return fc;
  }

  createChangeHistoryRowEntry(fieldChange: HistoryFieldChange): ChangeHistoryRowEntry {
    let fromText: string;
    let toText: string;

    //if (fieldChange.fieldName.startsWith(TotalsPageItem.nameof("applyToMarkupsAndTotals"))) {

    // Since estimateItemObjectHandler is passed to HistoryFieldChange, this changes context and can't use wbsChangeCodeName there!
    // WbsChooser sets wbsItemsByCode.UniFormat_3#UniFormat.code/name, but Item Explorer just sets wbsItemsByCode for UniFormat/MasterFormat/etc
    // const wbsKey = EstimateItem.nameof("wbsItemsByCode");
    // if (fieldChange.fieldName.startsWith(wbsKey)) {
    //   if (this.wbsChangeCodeName) {
    //     if (this.wbsChangeCodeName === wbsKey) {
    //       // Both
    //       fromText = fieldChange.fromValue['code'] + ' ' + fieldChange.fromValue['name'];
    //       toText = fieldChange.toValue['code'] + ' ' + fieldChange.toValue['name'];
    //     }
    //     else if (this.wbsChangeCodeName.endsWith('.code')) {
    //       // For some reason, fromValue might be undef
    //       if (fieldChange.fromValue) {
    //         fromText = fieldChange.fromValue['code'];
    //       } else {
    //         fromText = '';
    //       }

    //       toText = fieldChange.toValue['code'];
    //     }
    //     else {
    //       fromText = fieldChange.fromValue['name'];
    //       toText = fieldChange.toValue['name'];
    //     }
    //   }
    //   else {
    //     fromText = fieldChange.formatFromValue();
    //     toText = fieldChange.formatToValue();
    //   }
    //   if (fromText.trim() === '') fromText = this.translation.translate('wbsRow.Unassigned_Wbs');
    //   if (toText.trim() === '') toText = this.translation.translate('wbsRow.Unassigned_Wbs');
    //} else {

    fromText = fieldChange.formatFromValue();
    toText = fieldChange.formatToValue();
    //}
    return new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, fromText, toText);
  }

  isPassFieldName(fieldName: string) {
    return fieldName.startsWith('pass.') || fieldName.startsWith(EstimateChangeHelper.passesByNumberKey + '.');
  }

  makeArrayPath(fieldName: string, index: number) {
    return fieldName + '[' + index.toString() + ']';
  }

  load(changeHistoryRow: ChangeHistoryRow, cm: ChangeModel, label = '') {
    changeHistoryRow.dateOfChange = cm.dateOfChange;
    changeHistoryRow.userName = cm.userName;
    changeHistoryRow.userId = cm.userId;
    changeHistoryRow.objectTypeId = cm.objectTypeId;
    changeHistoryRow.objectId = cm.objectId;
    changeHistoryRow.rowTitle = label;
    changeHistoryRow.changeType = cm.changeType;
    changeHistoryRow.changeMethod = cm.changeMethod;

    // Hide Update per Tim
    //if (cm.changeType !== ChangeType.Update) {
    changeHistoryRow.changeTypeText = cm.changeTypeText;
    //}

    changeHistoryRow.toText = this.toText;
    changeHistoryRow.changeMethodText = cm.changeMethodText;
    //changeHistoryRow.changedEntityDescripOrName = cm.changedEntityDescripOrName;

    let baseFieldName = cm.baseFieldName;
    if (changeHistoryRow.objectTypeId === EstimateItem.typeId && baseFieldName == EstimateItem.nameof('formulaId'))
      baseFieldName = EstimateItem.nameof('formulaName');

    const fieldChange = cm.values.firstOrDefault((v) => v.fieldName === baseFieldName);
    if (fieldChange) {
      changeHistoryRow.baseEntry = this.createChangeHistoryRowEntry(fieldChange);
      if (
        changeHistoryRow.objectTypeId === TotalsPageItem.typeId &&
        fieldChange.fieldName === TotalsPageItem.nameof('order')
      )
        changeHistoryRow.isHidden = true;
      if (fieldChange.fieldName === 'id' || fieldChange.fieldName.endsWith('Id')) changeHistoryRow.isHidden = true;
    }

    const remainder = cm.values.filter((item) => item != fieldChange);

    if (cm.changeType == ChangeType.Update) {
      const passEntries = remainder.filter((v) => this.isPassFieldName(v.fieldName));
      const recalcValues = remainder.filter(
        (item) =>
          passEntries.indexOf(item) < 0 &&
          !(
            item.fieldName.endsWith('costCategory') ||
            item.fieldName === 'id' ||
            item.fieldName.endsWith('Id') ||
            item.fieldName.endsWith('AdjustmentMethod')
          )
      );

      if (passEntries.length) {
        const remarkKey = FieldPath.nameof<Pass>('remark');
        const valuesKey = FieldPath.nameof<Pass>('values');
        const resultKey = FieldPath.nameof<Pass>('result');
        const passRemark = passEntries.firstOrDefault(
          (entry) => this.isPassFieldName(entry.fieldName) && entry.fieldName.includes('.' + remarkKey)
        );
        const passValues = passEntries.filter(
          (entry) => this.isPassFieldName(entry.fieldName) && entry.fieldName.includes('.' + valuesKey)
        );
        const passResult = passEntries.firstOrDefault(
          (entry) => this.isPassFieldName(entry.fieldName) && entry.fieldName.endsWith('.' + resultKey)
        );

        if (passResult && cm.changeType == ChangeType.Update && (cm.changeMethod === ChangeMethod.AddQuantity || cm.changeMethod === ChangeMethod.SubtractQuantity)) {
          changeHistoryRow.changeMethodText += ' ' + passResult.formatFromValue();
        }

        if (passRemark && passRemark.fromValue) {
          const remarkSection = new ChangeHistoryRowSection(this.translate('remark'));
          changeHistoryRow.expandedSections.push(remarkSection);
          const entry = new ChangeHistoryRowEntry(undefined, passRemark.fromValue, passRemark.toValue);
          remarkSection.entries.push(entry);
        }

        if (passValues.length) {
          const variableValuesSection = new ChangeHistoryRowSection(this.translate('variableValues'));
          changeHistoryRow.expandedSections.push(variableValuesSection);
          passValues.forEach((fieldChange) => {
            const entryText = fieldChange.formatFromValue();
            let toEntryText;
            if (changeHistoryRow.changeMethod === ChangeMethod.ReplacePass) toEntryText = fieldChange.formatToValue();
            const entry = new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText, toEntryText);
            entry.toText = this.toText;
            variableValuesSection.entries.push(entry);
          });
          //let entryText = passResult.formatFromValue();
          //expandedSection.entries.push(new ChangeHistoryRowEntry(passResult.fieldDisplayName, entryText));
        }
      }

      if (recalcValues.length) {
        let translocoKey = 'recalculatedChanges';

        if (fieldChange && EstimateItem.isWbsItemFieldName(fieldChange.fieldName)) translocoKey = 'resultingChanges';
        else if (cm.changeMethod === ChangeMethod.Reprice || cm.changeMethod === ChangeMethod.Edit)
          translocoKey = 'changes';

        const expandedSection = new ChangeHistoryRowSection(this.translate(translocoKey)); //

        changeHistoryRow.expandedSections.push(expandedSection);
        recalcValues.forEach((fieldChange) => {
          const entry = this.createChangeHistoryRowEntry(fieldChange);

          // try to catch smae values slipping through
          let skip = fieldChange.fromValue === fieldChange.toValue;
          if (!skip) {
            skip = !fieldChange.fromValue && !fieldChange.toValue;
          }

          if (skip) {
            console.log(
              'load changehistory, changes for ' + fieldChange.fieldName + ' has same value:' + fieldChange.toValue
            );
          } else {
            entry.toText = this.toText;
            expandedSection.entries.push(entry);
          }
        });
      }
    } else if (cm.changeType == ChangeType.Add) {
      if (remainder.length) {
        const expandedSection = new ChangeHistoryRowSection(this.translate('initialValues'));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach((fieldChange) => {
          const entryText = fieldChange.formatFromValue();
          const entry = new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText);
          entry.toText = this.toText;
          expandedSection.entries.push(entry);
        });
      }
    } else if (cm.changeType == ChangeType.Delete) {
      if (remainder.length) {
        const expandedSection = new ChangeHistoryRowSection(this.translate('existingValues'));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach((fieldChange) => {
          const entryText = fieldChange.formatFromValue();
          const entry = new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText);
          entry.toText = this.toText;
          expandedSection.entries.push(entry);
        });
      }
    }
  }
}
