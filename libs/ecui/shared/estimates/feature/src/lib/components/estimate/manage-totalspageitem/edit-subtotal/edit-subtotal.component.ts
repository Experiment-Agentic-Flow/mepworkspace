import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  OnChanges,
  AfterViewChecked,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  NameSearchProvider,
  SuggestionSelection,
  TextInputLogic,
  TextInputLogicMode,
  KeyboardEventKey,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, FocusHelper, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { TotalsPageEditItem } from '../totals-page-edit-item';
import { TpiUndoHelper } from '../tpi-undo-helper';
import { TranslocoService } from '@jsverse/transloco';
import { TotalsPageItem } from '../../../../data/totalspageitem';

@Component({
  selector: 'twineworkspace-edit-subtotal',
  templateUrl: './edit-subtotal.component.html',
  styleUrls: ['./edit-subtotal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSubtotalComponent implements OnInit, OnChanges, AfterViewChecked {
  @Input() id: string;
  @Input() focusByFieldName = '';
  @Input() totalsPageItemList: TotalsPageEditItem[];

  @Input() set subtotal(value: TotalsPageEditItem) {
    if (value !== undefined) {
      this._subtotal = value;
    }
  }
  get subtotal() {
    return this._subtotal;
  }
  private _subtotal: TotalsPageEditItem = new TotalsPageEditItem();

  @Input() set undoRedoStack(value: UndoRedoStack) {
    this.tpiUndoHelper.undoRedoStack = value;
  }

  @Output() fieldChanged = new EventEmitter<{
    id: string;
    fieldName: string;
    oldValue: string | number | boolean | string[];
    newValue: string | number | boolean | string[];
  }>();

  //subtotals: TotalsPageEditItem[] = [];
  subtotalNameLogic: TextInputLogic = new TextInputLogic();
  subtotalNameMax = TotalsPageItem.constraints.name.maxLength;
  subtotalApplyToLogic: TextInputLogic = new TextInputLogic();
  subtotalSearchProvider = new NameSearchProvider<{ id: string; name: string }>();
  applySubtotalEscKeyReverts = true;
  compoundingSelected = true;
  focusHelper = new FocusHelper();
  showBlankRow = true;
  totalsPageItemApplyList: { id: string; name: string }[] = [];
  private readonly tpiUndoHelper: TpiUndoHelper;

  constructor(private translation: TranslocoService) {
    this.tpiUndoHelper = new TpiUndoHelper((fieldName: string) => {
      if (fieldName === FieldPath.nameof<TotalsPageItem>('name')) {
        this.subtotalNameLogic.setInitialValue(this.subtotal.totalsPageItem.name, true);
      } else if (fieldName === FieldPath.nameof<TotalsPageItem>('compoundingSubtotal')) {
        this.compoundingSelected = this.subtotal.totalsPageItem.compoundingSubtotal;
      }
    });
  }

  fieldNameToElementId(fieldName: string): string {
    let elementId = '';
    switch (fieldName) {
      case TotalsPageItem.nameof('name'):
        elementId = 'subtotalName';
        break;
      case TotalsPageItem.nameof('compoundingSubtotal'):
        elementId = this.compoundingSelected ? 'compoundingRadioButton' : 'simpleRadioButton';
        break;
    }

    return elementId;
  }

  setFieldValues(tpei: TotalsPageEditItem) {
    this.subtotalNameLogic.clearError();
    this.subtotalApplyToLogic.clearError();

    const totalsPageItem = tpei.totalsPageItem;
    this.compoundingSelected = totalsPageItem.compoundingSubtotal;
    const idApplyTo =
      totalsPageItem.applyToMarkupsAndTotals && totalsPageItem.applyToMarkupsAndTotals.length
        ? totalsPageItem.applyToMarkupsAndTotals[0]
        : '';
    this.initializeApplyTo(idApplyTo);

    this.subtotalNameLogic.setInitialValue(totalsPageItem.name, true);
    this.onRadioButtonSelected(totalsPageItem.compoundingSubtotal);
    if (this.focusByFieldName) {
      this.setFocusToFieldByFieldName(this.focusByFieldName);
    }
    this.tpiUndoHelper.totalsPageItem = tpei.totalsPageItem;
  }

  setFocusToFieldByFieldName(fieldName: string) {
    const elementId = this.fieldNameToElementId(fieldName);
    if (elementId) {
      this.focusHelper.requestFocusAndSelectOnId(elementId);
    }

    //this.valueLogic.setInitialValue('');
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnChanges(changes: SimpleChanges) {
    const keys = Object.keys(changes);
    let totalsPageItemList: TotalsPageEditItem[];
    let focusByFieldName: string;

    keys.forEach((key) => {
      if (key === FieldPath.nameof<EditSubtotalComponent>('focusByFieldName')) {
        focusByFieldName = changes[key].currentValue;
      }

      if (key === FieldPath.nameof<EditSubtotalComponent>('totalsPageItemList')) {
        totalsPageItemList = changes[key].currentValue;
      }
    });
    //make sure this is processed first!
    if (focusByFieldName !== undefined) {
      this.focusByFieldName = focusByFieldName;
    }

    // then this
    if (this.subtotal !== undefined) {
      if (this.totalsPageItemList) {
        this.setTotalsPageItemApplyList(this.totalsPageItemList);
      }
      this.setFieldValues(this._subtotal);
    }

    // and finally this
    if (totalsPageItemList !== undefined) {
      this.setTotalsPageItemApplyList(totalsPageItemList);
    }
  }

  ngOnInit() {
    //this.subtotalNameLogic.validatorBlur = () => this.validateSubtotalNameBlur();
    this.subtotalNameLogic.validatorKey = () => this.validateSubtotalNameKey();
  }

  ngOnDestroy() {
    this.tpiUndoHelper.destroy();
  }

  onChange(fieldName: string, newValue: string | number | boolean) {
    const oldValue = this._subtotal.totalsPageItem[fieldName] ?? '';
    this._subtotal.totalsPageItem[fieldName] = newValue;

    if (oldValue !== newValue) {
      this.fieldChanged.emit({
        id: this._subtotal.totalsPageItem.id,
        fieldName: fieldName,
        oldValue: oldValue,
        newValue: newValue,
      });
    }
  }

  public translateFromKey(key: string): string {
    return this.translation.translate('estimates.estimate.manageTotalsPage.' + key);
  }

  get titleLabel(): string {
    let label = '';
    if (this.subtotal) {
      if (this.subtotal.totalsPageItem.isNetCosts) {
        label = this.translateFromKey('editNetCostsTotal');
      } else if (this.subtotal.totalsPageItem.isGrandTotal) {
        label = this.translateFromKey('editGrandTotal');
      } else if (this.subtotal.totalsPageItem.isSubtotal) {
        label = this.translateFromKey('editSubtotal');
      } else if (this.subtotal.totalsPageItem.isSpacer) {
        label = this.translateFromKey('editSpacer');
      }
    }

    return label;
  }

  private checkNameForError(logic: TextInputLogic): boolean {
    return logic.errorCode === '' || logic.errorCode === undefined;
  }

  onNameChange() {
    if (this.checkNameForError(this.subtotalNameLogic)) {
      this.onChange(FieldPath.nameof<TotalsPageItem>('name'), this.subtotalNameLogic.value);
    }
  }

  get toolTipSubtotalName() {
    return this.subtotalNameLogic.hasValue ? this.subtotalNameLogic.value : '';
  }
  /*
  validateSubtotalNameBlur(): boolean {
    if (this.subtotalNameLogic.hasValue) {
      if (this.subtotalNameLogic.value.length > this.subtotalNameMax) {
        this.subtotalNameLogic.errorCode = 'fieldMustBeFewerChars';
        this.subtotalNameLogic.errorArgs = { maxLength: this.subtotalNameMax };
        return false;
      }
      else {
        this.subtotalNameLogic.errorCode = '';
        return true;
      }
    }
  }*/

  validateSubtotalNameKey() {
    if (this.subtotalNameLogic.hasValue) {
      if (this.subtotalNameLogic.value.length > this.subtotalNameMax) {
        this.subtotalNameLogic.errorCode = 'fieldMustBeFewerChars';
        this.subtotalNameLogic.errorArgs = { maxLength: this.subtotalNameMax };
        return false;
      }
      this.subtotalNameLogic.errorCode = '';
      return true;
    }
  }

  get toolTipApplySubtotalLogic() {
    return this.subtotalApplyToLogic.hasValue ? this.subtotalApplyToLogic.value : '';
  }

  setTotalsPageItemApplyList(totalsPageItemList: TotalsPageEditItem[]) {
    this.totalsPageItemApplyList = [];
    totalsPageItemList.forEach((tpei) => {
      if (!this._subtotal || tpei.totalsPageItem.id !== this._subtotal.totalsPageItem.id) {
        if (tpei.totalsPageItem.isMarkup || tpei.totalsPageItem.isSubtotal) {
          const tpi = tpei.totalsPageItem;
          const name = TotalsPageEditItem.nameToSearchEntry(tpei, totalsPageItemList);
          this.totalsPageItemApplyList.push({ id: tpi.id, name: name });
        }
      }
    });

    this.subtotalSearchProvider.setItems(this.totalsPageItemApplyList, true);
  }

  initializeApplyTo(applyToId: string) {
    let name = '';
    if (applyToId && this.totalsPageItemApplyList.length) {
      const tpei = this.totalsPageItemList.find((tpei) => tpei.totalsPageItem.id === applyToId);
      if (tpei) {
        name = TotalsPageEditItem.nameToSearchEntry(tpei, this.totalsPageItemList);
      }
    }
    this.subtotalApplyToLogic.setInitialValue(name);
  }

  onSubtotalApplyToSelected(selected: SuggestionSelection) {
    const newItem = this.subtotalSearchProvider.getSelectedItem(selected);
    let oldId = '';
    if (
      this._subtotal.totalsPageItem.applyToMarkupsAndTotals &&
      this._subtotal.totalsPageItem.applyToMarkupsAndTotals[0]
    ) {
      oldId = this._subtotal.totalsPageItem.applyToMarkupsAndTotals[0];
    }

    this.subtotalApplyToLogic.value = newItem.name;
    this.subtotalApplyToChanged(oldId, newItem.id);
  }

  private subtotalApplyToChanged(oldValue: string, newValue: string) {
    const changed = oldValue !== newValue;
    if (changed) {
      if (this._subtotal) {
        this._subtotal.totalsPageItem.applyToMarkupsAndTotals = [newValue];
      }

      this.fieldChanged.emit({
        id: this._subtotal.totalsPageItem.id,
        fieldName: FieldPath.nameof<TotalsPageItem>('applyToMarkupsAndTotals'),
        newValue: [newValue],
        oldValue: [oldValue],
      });
    }
  }

  // TODO: Uncomment if needed
  //onSubtotalApplyToEntered() {
  /* we won't allowing typed matching because name is not unique

    this.subtotalApplyToLogic.errorCode = "";
    if (this.subtotalApplyToLogic.hasValue) {
      const value = this.SearchProvider.getEnteredValue(this.subtotalApplyToLogic.value);
      if (!value) {
        this.subtotalApplyToLogic.errorCode = 'noMatchesFound';
      }
    }

    if ( ! this.subtotalApplyToLogic.errorCode) {
      const oldValue = this.subtotal.totalsPageItem.applyToMarkupsAndTotals[0];
      const newValue = this.subtotalApplyToLogic.value ?? "";

      this.subtotalApplyToChanged(oldValue, newValue);
    }
    */
  //}

  onRadioButtonSelected(compounding: boolean) {
    if (compounding && this.compoundingSelected !== true) {
      this.compoundingSelected = true;
      this.onChange(FieldPath.nameof<TotalsPageItem>('compoundingSubtotal'), true);
    } else if (!compounding && this.compoundingSelected !== false) {
      this.compoundingSelected = false;
      this.onChange(FieldPath.nameof<TotalsPageItem>('compoundingSubtotal'), false);
    }
  }

  onKeyUpRadioButtonSelection(event: KeyboardEvent, compounding: boolean) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onRadioButtonSelected(compounding);
    }
  }

  get showType(): boolean {
    let value = false;
    if (this.subtotal) {
      const tpi = this.subtotal.totalsPageItem;
      value = !(tpi.isGrandTotal || tpi.isNetCosts);
    }
    return value;
  }

  get showApplyTo(): boolean {
    let value = false;
    if (this.subtotal) {
      const tpi = this.subtotal.totalsPageItem;
      value = !(tpi.isGrandTotal || tpi.isNetCosts);
    }
    return value;
  }
}
