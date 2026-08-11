import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  SimpleChanges,
  AfterViewChecked,
  OnChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { TotalsPageEditItem } from '../totals-page-edit-item';
import { TpiUndoHelper } from '../tpi-undo-helper';
import { TranslocoService } from '@jsverse/transloco';
import {
  FilterModel,
  NameSearchProvider,
  SuggestionSelection,
  TextInputLogic,
  TextInputLogicMode,
  ViewConditionInfo,
} from '@hcworkspace/ecui/ui-common';
import {
  DataTypeUtils,
  DisplayCategory,
  FieldPath,
  FocusHelper,
  TranslationLanguageChanged,
  UndoRedoStack,
  ValuesProvider,
} from '@hcworkspace/ecui/utils-common';
import { ConditionInfo } from '@hcworkspace/ecui/utils-common-model';
import { MarkupCalcType, TotalsPageItem } from '../../../../data/totalspageitem';
import { EstimateValidator } from '../../../create/estimate-validator';
import { cloneDeep } from 'lodash';
import { FilterChangeEvent, FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';

@Component({
  selector: 'twineworkspace-edit-markup',
  templateUrl: './edit-markup.component.html',
  styleUrls: ['./edit-markup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditMarkupComponent implements OnInit, OnChanges, AfterViewChecked {
  @Input() totalsPageItemList: TotalsPageEditItem[];
  @Input() focusByFieldName = '';
  @Input() showTrashIcon = true;
  @Input() filterValuesProvider = new ValuesProvider();
  // @Input('totalsPageItemList') set setTotalsPageItemList(totalsPageItemList: TotalsPageEditItem[]) {
  //   this.totalPageItems = [...totalsPageItemList];
  //   this.setTotalPageItems(totalsPageItemList);
  // }

  @Input() set markup(value: TotalsPageEditItem) {
    if (value !== undefined) {
      this._markup = value;
    }
  }
  get markup() {
    return this._markup;
  }
  private _markup: TotalsPageEditItem = new TotalsPageEditItem();

  @Input() set undoRedoStack(value: UndoRedoStack) {
    this.tpiUndoHelper.undoRedoStack = value;
  }

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  // private _fieldInfoDisplayCategories: DisplayCategory[] = [];

  // @Input("fieldInfoDisplayCategories") set fieldInfoDisplayCategories(value: DisplayCategory[]) {
  //   this._fieldInfoDisplayCategories = value;
  // }
  // get fieldInfoDisplayCategories():DisplayCategory[] { return this._fieldInfoDisplayCategories; }

  @Output() fieldChanged = new EventEmitter<{
    id: string;
    fieldName: string;
    oldValue: string | number | boolean | string[] | ConditionInfo[];
    newValue: string | number | boolean | string[] | ConditionInfo[];
  }>();

  private _costTypes: { id: string; code: string; name: string; isDeleted?: boolean }[];
  get costTypes(): { id: string; code: string; name: string; isDeleted?: boolean }[] {
    return this._costTypes;
  }
  @Input() set costTypes(value: { id: string; code: string; name: string; isDeleted?: boolean }[]) {
    this._costTypes = [];

    value.forEach((costType) => {
      if (!costType.isDeleted) {
        this._costTypes.push(costType);
      } else {
        // include a deleted cost type if one of the codes used in the markup is present.
        // This is the case where a user creates a markup an dsomeday the customer removes a Cost Type
        if (
          this.markup.totalsPageItem.restrictToCostTypes &&
          this.markup.totalsPageItem.restrictToCostTypes.some((ctcode) => ctcode === costType.code)
        ) {
          this._costTypes.push(costType);
        }
      }
    });
  }

  restrictToCheckedItemIds: string[] = [];
  restrictToCheckedItemCodes: string[] = [];
  //onapplyToMarkupsCheckedItemIds: string[] = [];
  totalsPageItems: TotalsPageItem[] = [];
  nameLogic: TextInputLogic = new TextInputLogic();
  tagLogic: TextInputLogic = new TextInputLogic();
  valueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  checkedCheckboxes: string[] = [];
  calcTypes: { id: string; name: string }[] = [];
  selectedCalcType: { id: string; name: string };
  focusHelper = new FocusHelper();

  //TODO: Need to change with correct maxlegth values
  nameMaxLength = TotalsPageItem.constraints.name.maxLength;
  tagMaxLength = TotalsPageItem.constraints.tag.maxLength;

  markupSearchProvider = new NameSearchProvider<{ id: string; name: string }>();
  markupApplyToLogic: TextInputLogic = new TextInputLogic();
  applyMarkupEscKeyReverts = true;

  allViewConditonInfo: ConditionInfo[] = [];
  //totalPageItems: TotalsPageEditItem[];
  totalsPageItemApplyList: { id: string; name: string }[] = [];
  translationLanguageChanged: TranslationLanguageChanged;
  labelForDefaultApplyTo = '';

  checkboxInfo: { key: string; labelKey: string; text: string; fieldName: string }[] = [
    {
      key: 'taxableItem',
      labelKey: 'markupCheckboxes.applyOnlyToTaxableItems',
      text: this.translate('markupCheckboxes.applyOnlyToTaxableItems'),
      fieldName: FieldPath.nameof<TotalsPageItem>('applyToOnlyTaxableItems'),
    },
    {
      key: 'allocate',
      labelKey: 'markupCheckboxes.allocate',
      text: this.translate('markupCheckboxes.allocate'),
      fieldName: FieldPath.nameof<TotalsPageItem>('allocatable'),
    },
    {
      key: 'printOrReport',
      labelKey: 'markupCheckboxes.hideFromViewOnPrintReport',
      text: this.translate('markupCheckboxes.hideFromViewOnPrintReport'),
      fieldName: FieldPath.nameof<TotalsPageItem>('excludeFromReports'),
    },
  ];

  private readonly tpiUndoHelper: TpiUndoHelper;

  constructor(private translation: TranslocoService) {
    this.calcTypes = [
      { id: MarkupCalcType.Percent.toString(), name: this.translate('typeLabels.percent') },
      { id: MarkupCalcType.PerHour.toString(), name: this.translate('typeLabels.perHour') },
      { id: MarkupCalcType.LumpSum.toString(), name: this.translate('typeLabels.lumpSum') },
      { id: MarkupCalcType.MarginPercent.toString(), name: this.translate('typeLabels.margin') },
    ];

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    //this.valueLogic.validatorKey = () => EstimateValidator.validateProjectSizeKey(this.valueLogic, this.tagMaxLength);

    this.tpiUndoHelper = new TpiUndoHelper((fieldName: string) => {
      switch (fieldName) {
        case FieldPath.nameof<TotalsPageItem>('name'):
          this.nameLogic.setInitialValue(this.markup.totalsPageItem.name, true);
          break;
        case FieldPath.nameof<TotalsPageItem>('tag'):
          this.tagLogic.setInitialValue(this.markup.totalsPageItem.tag, true);
          break;
        case FieldPath.nameof<TotalsPageItem>('value'):
          this.valueLogic.setInitialValue(this.markup.totalsPageItem.value, true);
          break;
        case FieldPath.nameof<TotalsPageItem>('calcType'):
          const typeEntry = this.calcTypes.find((x) => x.id === this.markup.totalsPageItem.calcType.toString());
          if (typeEntry) {
            this.selectedCalcType = typeEntry;
          }
          break;
        case FieldPath.nameof<TotalsPageItem>('applyToOnlyTaxableItems'):
          this.updateCheckbox('taxableItem');
          break;
        case FieldPath.nameof<TotalsPageItem>('allocatable'):
          this.updateCheckbox('allocate');
          break;
        case FieldPath.nameof<TotalsPageItem>('excludeFromReports'):
          this.updateCheckbox('printOrReport');
          break;
        case FieldPath.nameof<TotalsPageItem>('restrictToCostTypes'):
          this.updateRestrictToCostTypes(this._markup.totalsPageItem);
          break;
        case FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals'):
          this.initializeApplyTo(this._markup.totalsPageItem.applyToMarkupsAndTotals);
          break;
        case FieldPath.nameof<TotalsPageItem>('conditions'):
          this.updateConditions(this._markup.totalsPageItem);
          break;
      }
    });
  }

  languageChanged() {
    const calcTypeMap: { calcType: MarkupCalcType; labelKey: string }[] = [
      { calcType: MarkupCalcType.Percent, labelKey: 'percent' },
      { calcType: MarkupCalcType.PerHour, labelKey: 'perHour' },
      { calcType: MarkupCalcType.LumpSum, labelKey: 'lumpSum' },
      { calcType: MarkupCalcType.MarginPercent, labelKey: 'margin' },
    ];

    calcTypeMap.forEach((entry) => {
      const item = this.calcTypes.find((ct) => ct.id === entry.calcType.toString());
      if (item) {
        item.name = this.translate('typeLabels.' + entry.labelKey);
      }
    });

    this.calcTypes = [...this.calcTypes];

    this.checkboxInfo.forEach((cbi) => {
      cbi.text = this.translate(cbi.labelKey);
    });

    this.labelForDefaultApplyTo = this.translateFrom('', 'default');

    this.valueLogic.localeChanged();
    this.markupApplyToLogic.setInitialValue(this.labelForDefaultApplyTo);

    this.setTotalsPageItemApplyList(this.totalsPageItemList);
  }

  ngOnInit() {
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.tagLogic.validatorKey = () => this.validateTagKey();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.tpiUndoHelper.destroy();
  }

  ngOnChanges(changes: SimpleChanges) {
    const keys = Object.keys(changes);
    let totalsPageItemList: TotalsPageEditItem[];
    let focusByFieldName: string;

    keys.forEach((key) => {
      if (key === FieldPath.nameof<EditMarkupComponent>('focusByFieldName')) {
        focusByFieldName = changes[key].currentValue;
      }

      if (key === FieldPath.nameof<EditMarkupComponent>('totalsPageItemList')) {
        totalsPageItemList = changes[key].currentValue;
      }
    });
    if (focusByFieldName !== undefined) {
      this.focusByFieldName = focusByFieldName;
    }

    if (this.markup !== undefined) {
      if (this.totalsPageItemList) {
        this.setTotalsPageItemApplyList(this.totalsPageItemList);
      }
    }

    this.setFieldValues(this._markup);

    if (totalsPageItemList !== undefined) {
      this.setTotalsPageItemApplyList(totalsPageItemList);
    }
  }

  onChange(fieldName: string, newValue: string | number | boolean) {
    const oldValue = this._markup.totalsPageItem[fieldName];
    this._markup.totalsPageItem[fieldName] = newValue;

    if (oldValue !== newValue) {
      this.fieldChanged.emit({
        id: this._markup.totalsPageItem.id,
        fieldName: fieldName,
        oldValue: oldValue,
        newValue: newValue,
      });
    }
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  fieldNameToElementId(fieldName: string): string {
    let elementId = '';
    switch (fieldName) {
      case TotalsPageItem.nameof('name'):
        elementId = 'name';
        break;
      case TotalsPageItem.nameof('calcType'):
        elementId = 'type';
        break;
      case TotalsPageItem.nameof('value'):
        elementId = 'value';
        break;
      case TotalsPageItem.nameof('tag'):
        elementId = 'tag';
        break;
      case TotalsPageItem.nameof('restrictToCostTypes'):
        elementId = 'restrictToCostTypes';
        break;
      case TotalsPageItem.nameof('applyToMarkupsAndTotals'):
        elementId = 'apply-to-markup';
        break;
    }

    return elementId;
  }

  setFocusToFieldByFieldName(fieldName: string) {
    const elementId = this.fieldNameToElementId(fieldName);
    if (elementId) {
      this.focusHelper.requestFocusAndSelectOnId(elementId);
    }
  }

  private updateRestrictToCostTypes(totalsPageItem: TotalsPageItem) {
    const restrictToCostTypes = totalsPageItem.restrictToCostTypes;
    if (restrictToCostTypes) {
      this.restrictToCheckedItemIds = [];
      if (this.costTypes) {
        restrictToCostTypes.forEach((code) => {
          const costtype = this.costTypes.find((ct) => ct.code === code);
          this.restrictToCheckedItemIds.push(costtype.id);
        });
      }
    }
  }

  private updateConditions(totalsPageItem: TotalsPageItem) {
    this.allViewConditonInfo = [];
    if (totalsPageItem.conditions) {
      this.allViewConditonInfo = totalsPageItem.conditions;
    }
  }

  setFieldValues(event: TotalsPageEditItem) {
    this.nameLogic.clearError();
    this.tagLogic.clearError();
    this.valueLogic.clearError();
    this.checkedCheckboxes = [];
    this.tpiUndoHelper.totalsPageItem = event.totalsPageItem;

    this.updateRestrictToCostTypes(event.totalsPageItem);
    this.updateConditions(event.totalsPageItem);
    this.nameLogic.setInitialValue(event.totalsPageItem.name, true);
    this.tagLogic.setInitialValue(event.totalsPageItem.tag, true);
    this.selectedCalcType = this.calcTypes.find((ct) => ct.id === event.totalsPageItem.calcType.toString());
    this.markupApplyToLogic.clearError();

    this.initializeApplyTo(event.totalsPageItem.applyToMarkupsAndTotals);

    if (this.focusByFieldName) {
      this.setFocusToFieldByFieldName(this.focusByFieldName);
    }

    this.valueLogic.setInitialValue(event.totalsPageItem.value, true);

    this.checkboxInfo.forEach((item) => {
      if (event.totalsPageItem.getFieldValue(item.fieldName)) {
        this.checkedCheckboxes.push(item.key);
      }
    });
  }

  setTotalsPageItemApplyList(totalsPageItemList: TotalsPageEditItem[]) {
    this.totalsPageItemApplyList = [];
    this.totalsPageItemApplyList.push({ id: '', name: this.labelForDefaultApplyTo });
    totalsPageItemList?.forEach((tpei) => {
      if (!this._markup || tpei.totalsPageItem.id !== this._markup.totalsPageItem.id) {
        if (tpei.totalsPageItem.isMarkup || tpei.totalsPageItem.isSubtotal) {
          const tpi = tpei.totalsPageItem;
          if (tpi.active) {
            const name = TotalsPageEditItem.nameToSearchEntry(tpei, totalsPageItemList);
            this.totalsPageItemApplyList.push({ id: tpi.id, name: name });
          }
        }
      }
    });

    this.markupSearchProvider.setItems(this.totalsPageItemApplyList, true);
  }

  initializeApplyTo(applyToIds: string[]) {
    let name = this.labelForDefaultApplyTo;

    if (applyToIds && applyToIds.length) {
      const tpei = this.totalsPageItemList.find((tpei) => tpei.totalsPageItem.id === applyToIds[0]);
      if (tpei) {
        name = TotalsPageEditItem.nameToSearchEntry(tpei, this.totalsPageItemList);
      }
    }

    this.markupApplyToLogic.setInitialValue(name);
  }

  onRestrictToComboChanged() {
    this.restrictToCheckedItemCodes = [];
    this.restrictToCheckedItemIds.forEach((id) => {
      const costType = this.costTypes.find((ct) => ct.id === id);
      if (costType) {
        this.restrictToCheckedItemCodes.push(costType.code);
      }
    });
    const oldValue = this._markup.totalsPageItem.restrictToCostTypes
      ? this._markup.totalsPageItem.restrictToCostTypes
      : [];
    this.fieldChanged.emit({
      id: this._markup.totalsPageItem.id,
      fieldName: FieldPath.nameof<TotalsPageItem>('restrictToCostTypes'),
      oldValue: oldValue,
      newValue: this.restrictToCheckedItemCodes,
    });
  }

  // //Name stuff
  // get toolTipName() {
  //   return this.nameLogic.hasValue ? this.nameLogic.value : '';
  // }

  onNameChange() {
    if (!this.nameLogic.hasError) {
      this.onChange(FieldPath.nameof<TotalsPageItem>('name'), this.nameLogic.value);
    }
  }

  onTagChange() {
    if (!this.tagLogic.hasError) {
      this.onChange(FieldPath.nameof<TotalsPageItem>('tag'), this.tagLogic.value);
    }
  }

  // get toolTipValue() {
  //   return this.valueLogic.hasValue ? this.valueLogic.value : '';
  // }

  validateNameKey() {
    return EstimateValidator.validateNameKey(this.nameLogic, this.nameMaxLength);
  }

  validateTagKey() {
    return EstimateValidator.validateNameKey(this.tagLogic, this.tagMaxLength);
  }

  //Value stuffs
  onValueChange() {
    this.onChange(FieldPath.nameof<TotalsPageItem>('value'), this.valueLogic.floatingPointValue);
  }

  //Type stuff
  calcTypeChanged(key: string) {
    if (key === undefined) {
      return;
    }

    const typeEntry = this.calcTypes.find((x) => x.id === key);
    if (typeEntry) {
      const fieldName = FieldPath.nameof<TotalsPageItem>('calcType');
      this.selectedCalcType = typeEntry;
      const newCalcType = parseInt(typeEntry.id);
      this.onChange(fieldName, newCalcType);
    }
  }

  translate(key: string): string {
    return this.translation.translate('estimates.estimate.manageTotalsPage.' + key);
  }

  translateFrom(prefix: string, key: string): string {
    return this.translation.translate((prefix ? prefix + '.' : '') + key);
  }

  private updateCheckbox(key: string) {
    const index = this.checkedCheckboxes.indexOf(key);
    if (index < 0) {
      this.checkedCheckboxes.push(key);
    } else {
      this.checkedCheckboxes.splice(index, 1);
    }
  }

  checkboxClicked(key: string) {
    this.updateCheckbox(key);

    const fieldName = this.checkboxInfo.find((x) => x.key === key).fieldName;
    const newValue = this.checkedCheckboxes.includes(key);
    this.fieldChanged.emit({
      id: this._markup.totalsPageItem.id,
      fieldName: fieldName,
      newValue: newValue,
      oldValue: !newValue,
    });
  }

  isChecked(key: string): boolean {
    const toggleFlag = this.checkedCheckboxes && this.checkedCheckboxes.some((id) => id === key);
    return toggleFlag;
  }

  isDisabledCheckbox(key: string): boolean {
    return false;
  }

  // get toolTipApplyToMarkupLogic() {
  //   return this.markupApplyToLogic.hasValue ? this.markupApplyToLogic.value : '';
  // }

  //check for circular references if Apply To is set to newId
  causesCircularReference(newId: string): boolean {
    let circular = false;

    if (!this._markup.totalsPageItem.applyToMarkupsAndTotals) {
      this._markup.totalsPageItem.applyToMarkupsAndTotals = [];
    }

    let oldId = this._markup.totalsPageItem.applyToMarkupsAndTotals[0] ?? '';

    // this is a temporary assignment while we check to see if newId would cause a circular references
    this._markup.totalsPageItem.applyToMarkupsAndTotals = [newId];

    const visited: TotalsPageEditItem[] = [];
    let item = this._markup;
    visited.push(item);

    while (
      item.totalsPageItem &&
      item.totalsPageItem.applyToMarkupsAndTotals &&
      item.totalsPageItem.applyToMarkupsAndTotals.length
    ) {
      item = this.totalsPageItemList.find((m) => m.totalsPageItem.id == item.totalsPageItem.applyToMarkupsAndTotals[0]);
      if (!item) {
        break;
      }

      if (visited.find((m) => m === item)) {
        circular = true;
        break;
      }

      visited.push(item);
    }

    //restore the what-if value
    this._markup.totalsPageItem.applyToMarkupsAndTotals = [oldId];

    return circular;
  }

  onMarkupApplyToSelected(selected: SuggestionSelection) {
    const newItem = this.markupSearchProvider.getSelectedItem(selected);
    const oldId = this._markup.totalsPageItem.applyToMarkupsAndTotals?.length
      ? this._markup.totalsPageItem.applyToMarkupsAndTotals[0]
      : '';
    this.markupApplyToLogic.value = newItem.name;

    let circlular = this.causesCircularReference(newItem.id);

    if (circlular) {
      setTimeout(() => {
        this.markupApplyToLogic.errorCode = 'appliesToCircular';
        //this.markupApplyToLogic.value = '';
        //this.markupApplyToChanged(oldId, '');
      }, 1);
      return;
    }

    this.markupApplyToChanged(oldId, newItem.id);
  }

  private markupApplyToChanged(oldValue: string, newValue: string) {
    const changed = oldValue !== newValue;
    if (changed) {
      if (this._markup) {
        this._markup.totalsPageItem.applyToMarkupsAndTotals = [newValue];
      }

      this.fieldChanged.emit({
        id: this._markup.totalsPageItem.id,
        fieldName: FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals'),
        newValue: [newValue],
        oldValue: [oldValue],
      });
    }
  }

  onMarkupApplyToEntered() {
    // uncommented to fix MEPTW-3070, name is unique now with prefix of row order
    let value = '';
    this.markupApplyToLogic.clearError();
    if (this.markupApplyToLogic.hasValue && this.markupApplyToLogic.value !== 'Default') {
      value = this.markupSearchProvider.getEnteredId(this.markupApplyToLogic.value);
      if (!value) {
        this.markupApplyToLogic.errorCode = 'noMatchesFound';
      }
    }

    if (!this.markupApplyToLogic.errorCode) {
      const oldValue = this._markup.totalsPageItem.applyToMarkupsAndTotals?.length
        ? this._markup.totalsPageItem.applyToMarkupsAndTotals[0]
        : '';
      const newValue = value;
      this.markupApplyToChanged(oldValue, newValue);
    }
  }
  // TODO: Uncomment if needed
  //onAddFilterclick(){ }

  onAddCondition(conditions: ViewConditionInfo[]) {
    this.allViewConditonInfo = [...conditions] as unknown as ConditionInfo[];
    // normally, booleanOr should just stick with the condition it is attached to, but
    // booleanOr cannot be in the first position, so if it is, correct it.  This could happen if the
    // second condition has boolenaOr set to true and the first chip is removed, or if you
    // reorder the chips
    // Don't set 1st condition to AND for MEPTW-3232
    /*if (this.allViewConditonInfo.length > 0 && this.allViewConditonInfo[0].booleanOr)
      this.allViewConditonInfo[0].booleanOr = false;*/

    this.conditionsHaveChanged(this._markup.totalsPageItem.conditions, conditions);
  }

  onUpdateCondition(event: [ViewConditionInfo, boolean]) {
    const fcEvent = new FilterChangeEvent(event[0].fieldName, FilterChangeTypes.AndOr);
    fcEvent.data = { oldValue: event[1] };

    // Don't set 1st condition to AND for MEPTW-3232
    /*if (this.allViewConditonInfo.length > 0 && this.allViewConditonInfo[0].booleanOr)
      this.allViewConditonInfo[0].booleanOr = false;*/
    this.conditionsHaveChanged(this._markup.totalsPageItem.conditions, this.allViewConditonInfo, fcEvent);
  }

  onRemoveCondition(event: FilterModel) {
    // Back it up first or it'll be empty when allViewConditonInfo is reset
    const temp =
      this._markup.totalsPageItem.conditions && this._markup.totalsPageItem.conditions.length > 0
        ? [...this._markup.totalsPageItem.conditions]
        : [];
    this.allViewConditonInfo.remove(event.condition);
    this.allViewConditonInfo = [...this.allViewConditonInfo];

    this.conditionsHaveChanged(temp, this.allViewConditonInfo);
  }

  /* TODO: Uncomment if needed
  onTagComboChanged(){
    this.tag = [];
    this.selectedAddonTags.forEach(id => {
      const tag = this.addonTags.find(ct => ct.id === id.id);
      if (tag) {
        this.tag.push(tag);
      }
    });
    const oldValue = this.markupItem.totalsPageItem.restrictToCostTypes ? this.markupItem.totalsPageItem.restrictToCostTypes : [];
    this.fieldChanged.emit({ id: this.markupItem.totalsPageItem.id, fieldName: FieldPath.nameof<TotalsPageItem>('restrictToCostTypes'), oldValue:oldValue ,newValue: this.restrictCheckedItemCodes });
  }*/

  filterChanged(event: { fcEvent: FilterChangeEvent; changedByUser: boolean }) {
    this.conditionsHaveChanged(this._markup.totalsPageItem.conditions, this.allViewConditonInfo, event.fcEvent);
  }

  private static restoreOldValue(cond: ConditionInfo, oldValue: any): any {
    return oldValue !== undefined && oldValue !== null
      ? oldValue
      : DataTypeUtils.defaultValueFromDataType(cond.dataType);
  }

  conditionsHaveChanged(from: ConditionInfo[], to: ConditionInfo[], fcEvent?: FilterChangeEvent) {
    const oldValue = [] as ConditionInfo[];
    if (from && Array.isArray(from)) {
      from.forEach((c) => oldValue.push(cloneDeep(c)));

      // Apply old value since changes apply to a filter immediately
      if (fcEvent && fcEvent.data) {
        const cond = oldValue.find((ci) => ci.fieldName === fcEvent.fieldName);
        if (cond) {
          switch (fcEvent.changeType) {
            case FilterChangeTypes.ConditionInputChanged:
              if (fcEvent.data.which == 1) {
                cond.value = EditMarkupComponent.restoreOldValue(cond, fcEvent.data.oldValue);
              } else if (fcEvent.data.which == 2) {
                cond.value2 = EditMarkupComponent.restoreOldValue(cond, fcEvent.data.oldValue);
              }
              break;
            case FilterChangeTypes.AndOr:
              cond.booleanOr = fcEvent.data.oldValue;
              break;
            case FilterChangeTypes.ConditionChanged:
              // Restore old condition
              FilterModel.updateCondInfoByFilterCond(cond, fcEvent.data.oldValue);
              break;
            default:
              cond.setOfValues = fcEvent.data.oldValue;
              break;
          }
        }
      }
    }

    const newValue = [] as ConditionInfo[];
    if (to && Array.isArray(to)) {
      to.forEach((c) => newValue.push(cloneDeep(c)));
    }

    this.fieldChanged.emit({
      id: this._markup.totalsPageItem.id,
      fieldName: FieldPath.nameof<TotalsPageItem>('conditions'),
      oldValue: oldValue,
      newValue: newValue,
    });
  }
}
