import { Component, Input, Output, EventEmitter, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import {
  BsComboBoxComponent,
  InputLabelComponent,
  PrimaryButtonComponent,
  TextInputComponent,
  TextInputLogic,
  TextInputValidator,
} from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import {
  FieldFormat,
  FieldFormatBooleanMode,
  FieldFormatDateMode,
  FieldFormatMode,
  FormatParse,
  TranslationLanguageChanged,
} from '@hcworkspace/ecui/utils-common';
import { ColumnInfo, DataType, AlignText } from '@hcworkspace/ecui/utils-common-model';
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { ColumnOperationData } from './column-operation-data';
import { ColumnInfoOperations } from './column-info-operations';

@Component({
  selector: 'column-popup',
  templateUrl: './column-popup.component.html',
  styleUrls: ['../../../../../ui-common/src/lib/components/modals/bs-modal.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, TextInputComponent, InputLabelComponent, BsComboBoxComponent, PrimaryButtonComponent],
})
export class ColumnPopupComponent implements OnDestroy {
  static DateFormatTypePrefix = 'Date.';
  static TimeFormatTypePrefix = 'Time.';
  static BooleanFormatTypePrefix = 'Boolean.';
  static NumberFormatTypePrefix = 'Number.';

  consts = {
    name: {
      minLength: ViewColumnInfo.constraints.label.minLength,
      maxLength: ViewColumnInfo.constraints.label.maxLength,
    },
  };

  @Input() id: string;
  @Input() projectId: string;
  @Output() close = new EventEmitter<ColumnOperationData>();

  // TODO: LOC for these 3 AFTER production release
  private allFormatTypes = [
    {
      id: ColumnPopupComponent.NumberFormatTypePrefix + (FieldFormatMode.NumberFixedDecimal as number).toString(),
      name: 'Number with fixed-width decimal places',
      translocoKey: 'numberFixed',
    },
    {
      id: ColumnPopupComponent.NumberFormatTypePrefix + (FieldFormatMode.NumberVariableDecimal as number).toString(),
      name: 'Number with variable-width decimal places',
      translocoKey: 'numberVariable',
    },
    {
      id: ColumnPopupComponent.NumberFormatTypePrefix + (FieldFormatMode.NumberCurrency as number).toString(),
      name: 'Currency with fixed-width decimal places',
      translocoKey: 'numberFixedCurrency',
    },
    {
      id: ColumnPopupComponent.BooleanFormatTypePrefix + FieldFormatBooleanMode.FalseOrTrueText,
      name: '"True" and "False"',
      translocoKey: 'booleanTrueAndFalse',
    },
    {
      id: ColumnPopupComponent.BooleanFormatTypePrefix + FieldFormatBooleanMode.NoOrYesText,
      name: '"Yes" and "No"',
      translocoKey: 'booleanYesAndNo',
    },
    {
      id: ColumnPopupComponent.BooleanFormatTypePrefix + FieldFormatBooleanMode.BlankOrXText,
      name: '"X" and " "',
      translocoKey: 'booleanXAndBlank',
    },
    {
      id: ColumnPopupComponent.BooleanFormatTypePrefix + FieldFormatBooleanMode.ZeroOrOneText,
      name: '"1" and "0"',
      translocoKey: 'boolean1And0',
    },
    {
      id: ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.ShortDate,
      name: 'ShortDate',
      translocoKey: 'formatShortDate',
    },
    {
      id: ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.MediumDate,
      name: 'MediumDate',
      translocoKey: 'formatMediumDate',
    },
    {
      id: ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.LongDate,
      name: 'LongDate',
      translocoKey: 'formatLongDate',
    },
    {
      id: ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.FullDate,
      name: 'LongDate',
      translocoKey: 'formatFullDate',
    },
    {
      id: ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.ISODate,
      name: 'ISODate',
      translocoKey: 'formatISODate',
    },
    //{ id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.None, name: "None"},
    {
      id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.ShortTime,
      name: 'ShortTime',
      translocoKey: 'formatShortTime',
    },
    {
      id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.MediumTime,
      name: 'MediumTime',
      translocoKey: 'formatMediumTime',
    },
    {
      id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.LongTime,
      name: 'LongTime',
      translocoKey: 'formatLongTime',
    },
    {
      id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.FullTime,
      name: 'FullTime',
      translocoKey: 'formatFullTime',
    },
    {
      id: ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.ISOTime,
      name: 'ISOTime',
      translocoKey: 'formatISOTime',
    },
  ];

  private allFormatDecimals = [
    { id: 'Decimal.0', name: '0' },
    { id: 'Decimal.1', name: '1' },
    { id: 'Decimal.2', name: '2' },
    { id: 'Decimal.3', name: '3' },
    { id: 'Decimal.4', name: '4' },
    { id: 'Decimal.5', name: '5' },
    { id: 'Decimal.6', name: '6' },
    { id: 'Decimal.7', name: '7' },
    { id: 'Decimal.8', name: '8' },
    // IEEE floating point number have a maximum precision of 15.95 digits, so a user can use 16 to
    // ensure they are displaying all digits.  This could be useful for creating an "export" view
    { id: 'Decimal.16', name: 'All', translocoKey: 'numberAllDecimals' },
  ];

  private allFormatAlignments = [
    { id: 'left', name: 'Left', translocoKey: 'alignLeft' },
    { id: 'center', name: 'Center', translocoKey: 'alignCenter' },
    { id: 'right', name: 'Right', translocoKey: 'alignRight' },
  ];

  private allYesNoDefault = [
    { id: 'yes', name: 'Yes' },
    { id: 'no', name: 'No' },
    { id: 'default', name: 'Default' },
  ];

  private translationLanguageChanged: TranslationLanguageChanged;
  private formatTypes = this.allFormatTypes;
  private formatDateTypes: { id: string; name: string }[];
  private formatTimeTypes: { id: string; name: string }[];
  private formatDecimals = this.allFormatDecimals;
  private formatAlignments = this.allFormatAlignments;
  public selectedFormatTypeId = '';
  public selectedFormatDateTypeId = '';
  public selectedFormatTimeTypeId = '';
  public selectedFormatDecimalId = '';
  public selectedFormatAlignmentId = '';
  public numberOfSections = 2;

  operation: string;
  readonly name = new TextInputLogic();
  columnInfo: ColumnInfo;
  columnFormat: FieldFormat;
  columnIndex: number;

  title: string;
  placeholder: string;
  inputLabel: string;
  fieldDisplayName: string;
  fieldDisplayNameLabel: string;

  maxLengthInputText: number = ViewColumnInfo.constraints.label.maxLength;

  // Try to use 2 buttons but make their texts configurable
  showOkButton = true;
  showCancelButton = true;
  //showYesButton = false;
  //showNoButton = false;

  okText = 'Ok';
  cancelText = 'Cancel';
  delete: string;
  para1: string;
  para2: string;

  yesReplace = false;

  columnInfoAlign: AlignText;

  constructor(public translation: TranslocoService /*, public readonly transition: Transition*/) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  languageChanged() {
    this.loadFormatEntryNames();

    this.allFormatDecimals.forEach((entry) => {
      if (entry.translocoKey) {
        entry.name = this.translate(entry.translocoKey);
      }
    });

    this.allFormatAlignments.forEach((entry) => {
      if (entry.translocoKey) {
        entry.name = this.translate(entry.translocoKey);
      }
    });

    this.allYesNoDefault.forEach((entry) => {
      entry.name = this.translation.translate(entry.id);
    });
  }

  translate(key: string): string {
    return this.translation.translate('spreadsheet.columnPopup.' + key);
  }

  loadFormatEntryNames() {
    this.allFormatTypes.forEach((entry) => {
      if (entry.translocoKey) {
        entry.name = this.translate(entry.translocoKey);
        if (
          this.columnInfo?.dataType === DataType.Date &&
          (entry.id.startsWith('Date.') || entry.id.startsWith(ColumnPopupComponent.TimeFormatTypePrefix))
        ) {
          const sampleDate = '1995-04-30T11:30:45Z'; // = new Date(1995, 4, 30, 8, 30, 45);
          if (entry.id.startsWith(ColumnPopupComponent.DateFormatTypePrefix)) {
            const formatDateText = entry.id.substring(ColumnPopupComponent.DateFormatTypePrefix.length);
            let dateText = FormatParse.getFormattedDateText(sampleDate, formatDateText);
            if (entry.id === ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.ISODate) {
              dateText = dateText.split('T')[0];
            }

            entry.name += ' (' + dateText + ')';
          } else {
            const formatTimeText = entry.id.substring(ColumnPopupComponent.TimeFormatTypePrefix.length);
            let timeText = FormatParse.getFormattedDateText(sampleDate, formatTimeText);
            if (entry.id === ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.ISOTime) {
              timeText = timeText.split('T')[1];
            }

            entry.name += ' (' + timeText + ')';
          }
        }
      }
    });
  }

  init(operation: string, column: ColumnInfo, columnIndex = -1) {
    this.numberOfSections = 2;

    this.operation = operation;
    this.formatTypes = undefined;
    this.formatDateTypes = undefined;
    this.formatTimeTypes = undefined;
    this.formatDecimals = undefined;
    this.formatAlignments = undefined;
    this.columnIndex = columnIndex;

    this.columnInfo = column;

    if (operation === ColumnInfoOperations.EditColumnLabel && this.columnInfo) {
      this.numberOfSections = 1;
    } else if (operation === ColumnInfoOperations.EditColumnFormat && this.columnInfo) {
      this.columnFormat = new FieldFormat(this.columnInfo.format, this.columnInfo.dataType);
      this.selectedFormatAlignmentId = this.columnInfo.align ? this.columnInfo.align : 'left';

      if (this.columnInfo.dataType === DataType.Number) {
        this.formatTypes = this.allFormatTypes.filter((ft) =>
          ft.id.startsWith(ColumnPopupComponent.NumberFormatTypePrefix)
        );
        if (this.columnFormat.fieldFormatMode === FieldFormatMode.NumberVariableDecimal) {
          this.formatDecimals = this.allFormatDecimals;
        } else {
          this.formatDecimals = this.allFormatDecimals.filter((ft) => ft.id !== 'Decimal.16');
        }

        this.selectedFormatTypeId =
          ColumnPopupComponent.NumberFormatTypePrefix + this.columnFormat.fieldFormatMode.toString();
        this.selectedFormatDecimalId = 'Decimal.' + this.columnFormat.numberOfDecimals.toString();
        // number are pretty much always right-aligned
        //this.selectedFormatAlignmentId = this.columnInfo.align ? this.columnInfo.align : "right";
        //this.formatAlignments = this.allFormatAlignments;
      } else if (this.columnInfo.dataType === DataType.Boolean) {
        this.formatTypes = this.allFormatTypes.filter((ft) =>
          ft.id.startsWith(ColumnPopupComponent.BooleanFormatTypePrefix)
        );
        this.selectedFormatTypeId = ColumnPopupComponent.BooleanFormatTypePrefix + this.columnFormat.booleanTextMode;
        this.formatAlignments = this.allFormatAlignments;
      } else if (this.columnInfo.dataType === DataType.String) {
        this.formatAlignments = this.allFormatAlignments;
        this.numberOfSections = 1;
      } else if (this.columnInfo.dataType === DataType.Date) {
        const format = this.columnFormat.datetimeFormatText;
        const parts = format.split(':');
        const isoTimeId = ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.ISOTime;
        const isoDateId = ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.ISODate;
        this.loadFormatEntryNames();

        this.formatDateTypes = this.allFormatTypes.filter((ft) =>
          ft.id.startsWith(ColumnPopupComponent.DateFormatTypePrefix)
        );

        this.selectedFormatDateTypeId = ColumnPopupComponent.DateFormatTypePrefix + parts[0];
        this.selectedFormatTimeTypeId = ColumnPopupComponent.TimeFormatTypePrefix + (parts[1] ?? '');
        if (this.selectedFormatDateTypeId === isoDateId) {
          this.formatTimeTypes = this.allFormatTypes.filter((ft) => ft.id === isoTimeId);
          this.selectedFormatTimeTypeId = isoTimeId;
        } else {
          this.formatTimeTypes = this.allFormatTypes.filter(
            (ft) => ft.id.startsWith(ColumnPopupComponent.TimeFormatTypePrefix) && ft.id !== isoTimeId
          );
          if (this.selectedFormatTimeTypeId === isoTimeId) {
            this.selectedFormatTimeTypeId = ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.MediumTime;
          }
        }
      }
    }

    this.name.errorCode = '';
    this.name.errorArgs = undefined;

    this.inputLabel = '';
    if (operation === ColumnInfoOperations.EditColumnLabel) {
      this.maxLengthInputText = ViewColumnInfo.constraints.label.maxLength;

      this.inputLabel = this.translate('columnLabel');
      this.fieldDisplayNameLabel = this.translate('fieldDisplayNameLabel');
    }

    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate('ok');

    this.yesReplace = false;

    switch (operation) {
      case ColumnInfoOperations.EditColumnLabel:
        this.title = this.translate('titleColumnLabel');
        this.name.setInitialValue(this.columnInfo.label);
        break;
      case ColumnInfoOperations.EditColumnFormat:
        this.title = this.translate('titleColumnFormat');
        break;
    }

    setTimeout(() => {
      const elem = document.getElementById(`${this.id}-input`);
      if (elem) {
        elem.focus();
      }
    }, 0);
  }

  get columnModalStyle(): { [key: string]: string } {
    const width = 464;
    let height = 284;
    height += (this.numberOfSections - 1) * 100;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  get toolTipViewName() {
    return this.name.hasValue ? this.name.value : '';
  }

  get showTextInput(): boolean {
    return this.operation !== ColumnInfoOperations.EditColumnFormat;
  }

  get showParagraphs(): boolean {
    return false;
  }

  get showFormatTypeComboBox(): boolean {
    return this.formatTypes != undefined;
  }

  get showFormatDateTypeComboBox(): boolean {
    return this.formatDateTypes != undefined;
  }

  get showFormatTimeTypeComboBox(): boolean {
    return this.formatTimeTypes != undefined;
  }

  get showFormatDecimalComboBox(): boolean {
    return this.formatDecimals != undefined;
  }

  get showFormatAlignmentComboBox(): boolean {
    return this.formatAlignments != undefined;
  }
  /*
  get yesDisabled(): boolean {
    return this.okDisabled;
  }
  get noDisabled(): boolean {
    return false;
  }
  onYes() {
  }
  onNo() {
  }*/

  get okDisabled(): boolean {
    if (this.operation === ColumnInfoOperations.EditColumnLabel) {
      return this.name.hasError || !this.name.hasValue;
    }

    return false;
  }

  onOk() {
    const vpd = new ColumnOperationData(this.operation, this.columnInfo, this.columnIndex);

    switch (this.operation) {
      case ColumnInfoOperations.EditColumnLabel:
        if (this.columnInfo.label !== this.name.value.trim()) {
          this.columnInfo.label = this.name.value.trim();
        }
        break;
      case ColumnInfoOperations.EditColumnFormat:
        if (this.columnInfoAlign) {
          if (this.columnInfo.align !== this.columnInfoAlign) {
            this.columnInfo.align = this.columnInfoAlign;
          }
        }
        if (this.columnInfo.format !== this.columnFormat.toFormatString()) {
          this.columnInfo.format = this.columnFormat.toFormatString();
        }

        break;
    }
    //For update the last modified date
    //this.transition.updateMepEstimatePayload();
    this.close.emit(vpd);
  }

  onCancel() {
    this.close.emit(undefined);
    this.selectedFormatAlignmentId = '';
  }

  formatChanged(key: string) {
    if (this.operation === ColumnInfoOperations.EditColumnFormat) {
      if (key.startsWith(ColumnPopupComponent.NumberFormatTypePrefix)) {
        const formatText = key.substring(ColumnPopupComponent.NumberFormatTypePrefix.length);
        const format = parseInt(formatText, 10);
        this.columnFormat.fieldFormatMode = format;
        if (this.columnFormat.fieldFormatMode === FieldFormatMode.NumberVariableDecimal) {
          this.formatDecimals = this.allFormatDecimals;
        } else {
          this.formatDecimals = this.allFormatDecimals.filter((ft) => ft.id !== 'Decimal.16');
        }
      } else if (key.startsWith(ColumnPopupComponent.BooleanFormatTypePrefix)) {
        const format = key.substring(ColumnPopupComponent.BooleanFormatTypePrefix.length);
        this.columnFormat.booleanTextMode = format as FieldFormatBooleanMode;
      }
    }
  }

  formatDateTimeChanged(id: string) {
    if (this.operation === ColumnInfoOperations.EditColumnFormat) {
      const isoTimeId = ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.ISOTime;
      const isoDateId = ColumnPopupComponent.DateFormatTypePrefix + FieldFormatDateMode.ISODate;

      if (id.startsWith(ColumnPopupComponent.DateFormatTypePrefix)) {
        this.selectedFormatDateTypeId = id;
      } else if (id.startsWith(ColumnPopupComponent.TimeFormatTypePrefix)) {
        this.selectedFormatTimeTypeId = id;
      }

      if (this.selectedFormatDateTypeId === isoDateId) {
        this.formatTimeTypes = this.allFormatTypes.filter((ft) => ft.id === isoTimeId);
        this.selectedFormatTimeTypeId = isoTimeId;
      } else {
        this.formatTimeTypes = this.allFormatTypes.filter(
          (ft) => ft.id.startsWith(ColumnPopupComponent.TimeFormatTypePrefix) && ft.id !== isoTimeId
        );
        if (this.selectedFormatTimeTypeId === isoTimeId) {
          this.selectedFormatTimeTypeId = ColumnPopupComponent.TimeFormatTypePrefix + FieldFormatDateMode.MediumTime;
        }
      }

      let formatDateText = this.selectedFormatDateTypeId.substring(ColumnPopupComponent.DateFormatTypePrefix.length);
      const formatTimeText = this.selectedFormatTimeTypeId.substring(ColumnPopupComponent.TimeFormatTypePrefix.length);

      if (formatTimeText) {
        formatDateText += ':' + formatTimeText;
      }

      this.columnFormat.fromFormatString(formatDateText, DataType.Date);
    }
  }

  formatDecimalChanged(key: string) {
    if (this.operation === ColumnInfoOperations.EditColumnFormat) {
      if (key.startsWith('Decimal.')) {
        const decimalText = key.substring('Decimal.'.length);
        let decimal = parseInt(decimalText, 10);
        if (decimal === 16 && this.columnFormat.fieldFormatMode !== FieldFormatMode.NumberVariableDecimal) {
          decimal = 8;
        }

        this.columnFormat.numberOfDecimals = decimal;
      }
    }
  }

  formatAlignmentChanged(key: AlignText) {
    if (this.operation === ColumnInfoOperations.EditColumnFormat) {
      if (this.allFormatAlignments.map((entry) => entry.id).indexOf(key) >= 0) {
        this.columnInfoAlign = key;
      }
    }
  }

  validateNameKey(): boolean {
    if (!TextInputValidator.validateMaxLength(this.name, this.consts.name.maxLength)) {
      return false;
    }

    return TextInputValidator.clearErrorCode(this.name);
  }

  validateNameBlur(): boolean {
    if (!TextInputValidator.validateRequired(this.name)) {
      return false;
    }

    this.name.value = this.name.value.trim();
    return true;
  }

  // Don't handle editingComplete in template since it may be fired up during focusout
  onKeyUpInput(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter && !this.okDisabled) {
      this.onOk();
    }
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      this.onCancel();
    }
  }
}
