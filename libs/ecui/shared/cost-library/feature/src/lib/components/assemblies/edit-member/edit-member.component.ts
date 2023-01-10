import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, ViewChild, OnDestroy } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { AssemblyMember, AssemblyDto, Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Variable } from 'libs/ecui/shared/formulas/feature/src/lib/dto/variable';
import { FormulaTools } from 'libs/ecui/shared/formulas/feature/src/lib/dto/formula-tools';
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { BsComponentModalComponent, FormulaDefinitionChanges, SuggestionSelection, TextInputLogic, UnitSearchProvider } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'edit-member',
  templateUrl: './edit-member.component.html',
  styleUrls: ['./edit-member.component.scss']
})
export class EditMemberComponent implements OnInit, OnDestroy {
  @ViewChild("estimateAddItemPopup") estimateAddItemPopup: BsComponentModalComponent;
  @Input() id: string;
  @Input("assemblyMember") set setAssemblyMember(event: AssemblyMember) {
    this.initializeFromAssemblyMember(event);
  }
  @Input("variables") set setVariables(event: Variable[]) {
    this.variables = event;
  }
  @Input() library: LibraryData;
  @Input("selectGeneralTab") set autoSelectGeneralTab(event: boolean) {
    this.setActiveTabIndex = event ? 0 : -1;
    this.tabSelectionReset.emit(false);
  }
  @Input() isAssemblyNameHasError = false;

  assemblyMember: AssemblyMember;
  variables: Variable[];
  itemLogic: TextInputLogic = new TextInputLogic();
  itemDescriptionLogic: TextInputLogic = new TextInputLogic();

  showAddItemScreen: boolean;
  attributeWbsTypeIds: string[] = [];


  backgroundColor = "#FFFFFF";
  itemDescriptionMax = AssemblyDto.constraints.itemDescription.maxLength;
  hasErrorInitially = false;
  setActiveTabIndex = -1;
  units: UnitWithCode[];
  private _warningMessage: string;

  addItemFromDialog: boolean = false;
  
  @Output() itemAdd = new EventEmitter<AddEstimateTakeoffItem>();
  @Output() fieldChanged = new EventEmitter<{ fieldName: string, value: string | number | boolean | object, isAddItem?: boolean }>();
  @Output() tabSelectionReset = new EventEmitter<boolean>();
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private translation: TranslocoService,
    private readonly unitRepository: UnitRepository
    ) {

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.itemDescriptionLogic.validatorBlur = () => this.validateItemDescriptionBlur();
    this.itemDescriptionLogic.validatorKey = () => this.validateItemDescriptionKey();
  }

  languageChanged() {}

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  ngOnInit() {
    this.unitRepository.getUnits().subscribe(units => {
      this.units = units;
    });
  }

  initializeFromAssemblyMember(assemblyMember: AssemblyMember) {
    this.assemblyMember = assemblyMember;
    this.itemLogic.value = assemblyMember.code ?? "";
    this.itemDescriptionLogic.errorCode = "";
    this._warningMessage = "";
    this.itemDescriptionLogic.setInitialValue(assemblyMember.description);
  }


  private onChange(fieldName: string, value: string | number) {
    this.fieldChanged.emit({ fieldName: fieldName, value: value });
  }

  onDescriptionChange() {
    this.onChange(FieldPath.nameof<AssemblyMember>("description"), this.itemDescriptionLogic.value);
  }
  showAddItemPopup() {
    if (this.estimateAddItemPopup) {
      this.showAddItemScreen = true;

      if (this.library.wbsTypes) {
        this.attributeWbsTypeIds = this.library.wbsTypes.map(item => item.id);
      } else {
        this.attributeWbsTypeIds = [];
      }
      this.estimateAddItemPopup.show();
      if (!this.itemLogic.focused) {
          this.itemLogic.focused = true;
      }
      
    }
  }

  hideAddItemPopup(event: [AddEstimateTakeoffItem[], string[]], type: string) {
    this.addItemFromDialog = false;
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
    }

    if (type === "ok") {
      const addEstimateTakeoffItems = event[0] as AddEstimateTakeoffItem[];
      const addEstimateTakeoffItem = addEstimateTakeoffItems[0];
      // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
      this.itemLogic.value = addEstimateTakeoffItem.code;//takeoffCode ?? "";
      this.itemDescriptionLogic.value = addEstimateTakeoffItem.description ?? "";
      if ( ! addEstimateTakeoffItem.isAssembly) {
        const changes = new FormulaDefinitionChanges(this.assemblyMember.id);
        changes.unit = addEstimateTakeoffItem.unit ?? "";
        this.addItemFromDialog = true;
        this.onFormulaChanged(changes, addEstimateTakeoffItem.id);
      }
      this.itemAdd.emit(addEstimateTakeoffItem);
      this.itemLogic.focused = false;
    }
    else {
      this.itemLogic.focused = false;
    }
  }

  validateItemDescriptionKey() {
    if (this.itemDescriptionLogic.hasValue) {
      if (this.itemDescriptionLogic.value.length > this.itemDescriptionMax) {
        this.itemDescriptionLogic.errorCode = "fieldMustBeFewerChars";
        this.itemDescriptionLogic.errorArgs = { maxLength: this.itemDescriptionMax };
        return false;
      }
      this.itemDescriptionLogic.errorCode = "";
      return true;
    }
  }

  validateItemDescriptionBlur() {
    if (this.itemDescriptionLogic.hasValue) {
      if (this.itemDescriptionLogic.value.length > this.itemDescriptionMax) {
        this.itemDescriptionLogic.errorCode = "fieldMustBeFewerChars";
        this.itemDescriptionLogic.errorArgs = { maxLength: this.itemDescriptionMax };
        return false;
      }
      this.itemDescriptionLogic.errorCode = "";
      return true;
    }
  }

  // the "changes" object passed in has an id and then any of its other propeties set or undefined.  The undefined
  // ones are not applied, but the set properties are applied.
  onFormulaChanged(changes: FormulaDefinitionChanges, assemblyMemberItemId?: string) {
    if (this.assemblyMember && changes.id === this.assemblyMember.id) {
      if (changes.formulaDefinition !== undefined) {
        //this.assemblyMember.formulaDefinition = changes.formulaDefinition;
        this.fieldChanged.emit({ fieldName: FieldPath.nameof<AssemblyMember>("formulaDefinition"), value: changes.formulaDefinition });
      }

      if (changes.unit !== undefined) {
        //this.assemblyMember.unit = changes.unit;
        this.itemUnitTypesMisMatchCheck(changes, assemblyMemberItemId);
        this.fieldChanged.emit({ fieldName: FieldPath.nameof<AssemblyMember>("unit"), value: changes.unit, isAddItem: this.addItemFromDialog });
      }
    }
  }

  private itemUnitTypesMisMatchCheck(changes: FormulaDefinitionChanges, assemblyMemberItemId: string) {
    let costLibraryItem: Item;
    if (assemblyMemberItemId !== undefined) {
      costLibraryItem = this.library?.items?.find(i => i.id === assemblyMemberItemId);
    } else if (this.assemblyMember && this.assemblyMember?.items?.length > 0) {
      costLibraryItem = this.library?.items?.find(i => i.id === this.assemblyMember.items[0].itemId);
    }
    const newUnit = changes.unit;
    if (costLibraryItem?.takeoffUnit && !FormulaTools.unitTypesMatch(costLibraryItem.takeoffUnit, newUnit, this.units)) {
      this._warningMessage = this.translation.translate('costLibrary.createAssembly.unitTypeMisMatchErrorMessage', { CLItemDesc: costLibraryItem.description, CLItemUnit: costLibraryItem.takeoffUnit, newUnit: newUnit });
    } else {
      this._warningMessage = "";
    }
  }

  get toolTipItemDescription() {
    return this.itemDescriptionLogic.hasValue ? this.itemDescriptionLogic.value : "";
  }

  get toolTipItem() {
    return this.itemLogic.hasValue ? this.itemLogic.value : "";
  }

  get isDisabled(): boolean {
    if (!this.itemLogic.hasValue && !this.itemDescriptionLogic.value) {
      return true;
    }
  }

  get warningMessage(): string {
    if (this._warningMessage) {
      return this._warningMessage;
    }
    return "";
 }
}
