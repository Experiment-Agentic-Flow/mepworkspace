import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, OnChanges, AfterViewChecked } from '@angular/core';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';
import { FieldPath, FocusHelper, UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { TotalsPageEditItem, TpiUndoHelper } from '../manage-totalspageitem.component';
import { TranslocoService } from '@ngneat/transloco';
import { TotalsPageItem } from '../../../../data/totalspageitem';

@Component({
  selector: 'twineworkspace-edit-spacer',
  templateUrl: './edit-spacer.component.html',
  styleUrls: ['./edit-spacer.component.scss']
})
  export class EditSpacerComponent implements OnInit, OnChanges, AfterViewChecked {
    @Input() id: string;
    @Input() focusByFieldName = "";
  
    @Input() set spacer(value: TotalsPageEditItem) {
      if (value !== undefined) {
        this._spacer = value;
        this.setFieldValues(this._spacer);
        this.tpiUndoHelper.totalsPageItem = value.totalsPageItem;
      }
    }
    get spacer() { return this._spacer; }
    private _spacer: TotalsPageEditItem = new TotalsPageEditItem();
    
    @Input() set undoRedoStack(value: UndoRedoStack) {
      this.tpiUndoHelper.undoRedoStack = value;
    }
  
    @Output() fieldChanged = new EventEmitter<{
      id: string,
      fieldName: string;
      oldValue: string | number | boolean;
      newValue: string | number | boolean;
    }>();
  
    spacerNameLogic: TextInputLogic = new TextInputLogic();
    spacerNameMax = TotalsPageItem.constraints.name.maxLength;
    focusHelper = new FocusHelper();
    private readonly tpiUndoHelper: TpiUndoHelper;
  
    constructor(private translation: TranslocoService) {
      this.tpiUndoHelper = new TpiUndoHelper(fieldName => {
        if (fieldName === FieldPath.nameof<TotalsPageItem>('name')) {
          this.spacerNameLogic.setInitialValue(this.spacer.totalsPageItem.name, true);
        }
      });
    }
  
    ngOnChanges(changes: SimpleChanges) {
      const keys = Object.keys(changes);
      let focusByFieldName: string;
  
      keys.forEach(key => {
        if (key === FieldPath.nameof<EditSpacerComponent>("focusByFieldName"))
          focusByFieldName = changes[key].currentValue;      
      });
  
      if (focusByFieldName !== undefined) {
          this.focusByFieldName = focusByFieldName;
      }
    }
  
    setFieldValues(value: TotalsPageEditItem) {
      this.spacerNameLogic.setInitialValue(value.totalsPageItem.name, true);
      if (this.focusByFieldName) {
          this.setFocusToFieldByFieldName(this.focusByFieldName);
      }
    }
  
    fieldNameToElementId(fieldName: string): string {
      let elementId = "";
      switch (fieldName)  {
        case TotalsPageItem.nameof("name"):
          elementId = "spacerName";
          break;
      }
  
      return elementId;
    }
  
    setFocusToFieldByFieldName(fieldName: string) {
      const elementId = this.fieldNameToElementId(fieldName)
      if (elementId)
          this.focusHelper.requestFocusAndSelectOnId(elementId);
    
      //this.valueLogic.setInitialValue('');
    }
  
    ngAfterViewChecked() {
      this.focusHelper.setFocusOnPendingId();
    }
  
    ngOnInit() {
        this.spacerNameLogic.validatorKey = () => this.validateSpacerNameKey();
    }
  
    ngOnDestroy() {
      this.tpiUndoHelper.destroy();
    }
  
    onChange(fieldName: string, newValue: string | number | boolean) {
      const oldValue = this._spacer[fieldName];
      this._spacer[fieldName] = newValue;
  
      if (oldValue !== newValue) 
        this.fieldChanged.emit({ id: this._spacer.totalsPageItem.id, fieldName: fieldName, oldValue: oldValue, newValue: newValue });
    }
  
    public translateFromKey(key: string): string {
      return this.translation.translate('estimates.estimate.manageTotalsPage.' + key);
    }
  
    get titleLabel(): string {
      const label = this.translateFromKey("editSpacer");
  
      return label;
    }
  
    private checkNameForError(logic: TextInputLogic): boolean {
      return logic.errorCode === '' || logic.errorCode === undefined;
    }
  
    onNameChange() {
      if (this.checkNameForError(this.spacerNameLogic))
        this.onChange(FieldPath.nameof<TotalsPageItem>('name'), this.spacerNameLogic.value);
    }
  
    get toolTipSpacerName() {
      return this.spacerNameLogic.hasValue ? this.spacerNameLogic.value : '';
    }
  
    validateSpacerNameKey() {
      if (this.spacerNameLogic.hasValue) {
        if (this.spacerNameLogic.value.length > this.spacerNameMax) {
          this.spacerNameLogic.errorCode = 'fieldMustBeFewerChars';
          this.spacerNameLogic.errorArgs = { maxLength: this.spacerNameMax };
          return false;
        }
        this.spacerNameLogic.errorCode = '';
        return true;
      }
    }
  }
  