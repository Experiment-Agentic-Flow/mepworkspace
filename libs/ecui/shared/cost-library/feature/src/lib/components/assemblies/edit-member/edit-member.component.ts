import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy, signal, ElementRef, AfterViewChecked } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyMember, AssemblyDto, Item, BrowserListItem } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Variable, FormulaTools, Formula, FormulaMetaData, FormulaDefinitionChanges} from '@hcworkspace/ecui/shared/formulas/model';
import { FieldPath, RepositoryByKey } from "@hcworkspace/ecui/utils-common";
import { BsComponentModalComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { TakeoffCalculatorComponent } from "@hcworkspace/ecui/shared/takeoff-calculator/feature";
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';

@Component({
  selector: 'edit-assembly-member',
  templateUrl: './edit-member.component.html',
  styleUrls: ['./edit-member.component.scss'],
  standalone: false
})
export class EditAssemblyMemberComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild("changeMemberBrowserPopup") changeMemberBrowserPopup: BsComponentModalComponent;
  @ViewChild('takeoffCalculator') takeoffCalculator: TakeoffCalculatorComponent;  
  @Input() id: string;
  @Input("assemblyMember") set setAssemblyMember(event: AssemblyMember) {
    this.initializeFromAssemblyMember(event);
  }
  @Input("variables") set set_variables(event: Variable[]) {
    this.variables = event;
    this.formulaForCalculator = this.getFormulaForCalculator();    
  }
  @Input() library: LibraryData;
  @Input("selectGeneralTab") set autoSelectGeneralTab(event: boolean) {
    this.setActiveTabIndex = event ? 0 : -1;
    this.tabSelectionReset.emit(false);
  }
  @Input() isAssemblyNameHasError = false;

  @ViewChild("memberPanelContainer", { static: false }) memberPanelContainer: ElementRef;
  private memberPanelHeight = signal(800);

  assemblyMember: AssemblyMember;
  variables: Variable[] = [];
  itemLogic: TextInputLogic = new TextInputLogic();
  itemDescriptionLogic: TextInputLogic = new TextInputLogic();
  formulaForCalculator: Formula;
  
  showingChangeMemberBrowserPopup: boolean;
  attributeWbsTypeIds: string[] = [];

  backgroundColor = "#FFFFFF";
  itemDescriptionMax = AssemblyDto.constraints.itemDescription.maxLength;
  hasErrorInitially = false;
  setActiveTabIndex = -1;
  units: UnitWithCode[];
  unitByCodeRepository: RepositoryByKey<UnitWithCode>;
  private _warningMessage: string;

  addItemFromDialog: boolean = false;
  
  @Output() itemAdd = new EventEmitter<BrowserListItem>();
  @Output() fieldChanged = new EventEmitter<{ fieldName: string, value: string | number | boolean | object, isAddItem?: boolean }>();
  @Output() tabSelectionReset = new EventEmitter<boolean>();
  private translationLanguageChanged: TranslationLanguageChanged;
  private testCalculationLabel = "";
  public chooseItemDialogLabel = "";

  constructor(
    private translation: TranslocoService,
    private formulaEngineManager: FormulaEngineManager,
    private readonly unitRepository: UnitRepository
    ) {

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.itemDescriptionLogic.validatorBlur = () => this.validateItemDescriptionBlur();
    this.itemDescriptionLogic.validatorKey = () => this.validateItemDescriptionKey();
    this.languageChanged();
  }

  languageChanged() {
    this.testCalculationLabel = this.translation.translate("editFormula.testCalculation");
    this.chooseItemDialogLabel = this.translation.translate("addFromCostLibraryBrowser.chooseItemToUpdateForAssembly");
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  ngOnInit() {
    this.unitRepository.getUnits().subscribe(units => {
      this.units = units;
      this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
    });
  }

  ngAfterViewChecked(): void {
    this.memberPanelHeight.set(this.memberPanelContainer?.nativeElement?.offsetHeight ?? 100);
  }

  getFormulaForCalculator() {
    const formulaForCalculator = new Formula();
    if (this.assemblyMember) {
      formulaForCalculator.id = this.assemblyMember.id;
      formulaForCalculator.formulaDefinition = this.assemblyMember.formulaDefinition;
      formulaForCalculator.formulaMetaData = new FormulaMetaData(this.assemblyMember.formulaMetaData);
      formulaForCalculator.unit = this.assemblyMember.unit;
      formulaForCalculator.variables = this.variables ? [...this.variables] : [];
      
      formulaForCalculator.name = this.testCalculationLabel;
    }
    return formulaForCalculator;
  }
 
  initializeFromAssemblyMember(assemblyMember: AssemblyMember) {
    this.assemblyMember = assemblyMember;
    this.itemLogic.value = assemblyMember.title;
    this.itemDescriptionLogic.errorCode = "";
    this._warningMessage = "";
    this.itemDescriptionLogic.setInitialValue(assemblyMember.description);
    this.formulaForCalculator = this.getFormulaForCalculator();
  }


  private onChange(fieldName: string, value: string | number) {
    this.fieldChanged.emit({ fieldName: fieldName, value: value });
  }

  onDescriptionChange() {
    this.onChange(FieldPath.nameof<AssemblyMember>("description"), this.itemDescriptionLogic.value);
  }

  showChangeMemberBrowserPopup() {
    if (this.changeMemberBrowserPopup) {
      this.showingChangeMemberBrowserPopup = true;

      if (this.library.wbsTypes) {
        this.attributeWbsTypeIds = this.library.wbsTypes.map(item => item.id);
      } else {
        this.attributeWbsTypeIds = [];
      }
     
      this.changeMemberBrowserPopup.show();
    }
  }

  closeChangeMemberBrowserPopup(event: { takeoffItems: BrowserListItem[] }, confirmClicked: boolean) {
    this.addItemFromDialog = false;
    if (this.changeMemberBrowserPopup) {
      // Hide it first or it'll cover busy spinner
      this.changeMemberBrowserPopup.hide();
    }

    if (confirmClicked && event?.takeoffItems?.length) {
      const takeoffItem = event.takeoffItems[0];
      // added below code for bugfix/MEPTW-1796, made changes to display only CL item code.
      this.itemLogic.value = takeoffItem.code;//takeoffCode ?? "";
      this.itemDescriptionLogic.value = takeoffItem.description ?? "";
      if ( ! takeoffItem.isAssembly) {
        const changes = new FormulaDefinitionChanges(this.assemblyMember.id);
        changes.unit = takeoffItem.unit ?? "";
        this.addItemFromDialog = true;
        this.onFormulaDefinitionChanged(changes, takeoffItem.id);
      }
      this.itemAdd.emit(takeoffItem);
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
  onFormulaDefinitionChanged(changes: FormulaDefinitionChanges, assemblyMemberItemId?: string) {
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

      this.formulaForCalculator = this.getFormulaForCalculator();

      this.doFormulaValidate(assemblyMemberItemId, changes.formulaDefinition);
    }
  }

  doFormulaValidate(id: string, formulaDefinition: string): void {
    const formula = new Formula();
    formula.id = id ?? this.assemblyMember.id;
    formula.name = id ?? this.assemblyMember.id; // use id as name, we will not be reporting errors using the name
    formula.unit = this.assemblyMember.unit;
    formula.formulaDefinition = formulaDefinition ? formulaDefinition.trim() : "";
    formula.variables = this.variables;

    this.formulaEngineManager.validateFormula(formula).subscribe(result => {
      let formulaMetaData = new FormulaMetaData(this.assemblyMember.formulaMetaData);     
      formulaMetaData.isProcedure = result.isProcedure;
      formulaMetaData.variablesUsed = result.variablesReferenced;
      formulaMetaData.hasDefinitionError = result.errors?.length > 0;
      formulaMetaData.errors = result.errors?.map(e => FormulaEngineManager.errorMessagesToString(e, this.translation));
      if (formulaMetaData.variablesUsed?.length === 0 && !formulaMetaData.hasDefinitionError)
        formulaMetaData = null;

      const oldMetaData = this.assemblyMember.formulaMetaData;
      const newMetaData = new FormulaMetaData(formulaMetaData);
      if (!newMetaData.isSame(oldMetaData)) {
        this.assemblyMember.formulaMetaData = newMetaData;
        this.formulaForCalculator = this.getFormulaForCalculator();    
        this.fieldChanged.emit({ fieldName: FieldPath.nameof<AssemblyMember>("formulaMetaData"), value: newMetaData });
      }
    });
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
