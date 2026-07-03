import { Component, OnInit, ViewChild, Input, OnDestroy, Output, EventEmitter, signal, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Formula, FormulaMetaData, Variable, VariableChoice, FormulaTools} from '@hcworkspace/ecui/shared/formulas/model';
import {
  AssemblyMemberItem,
  AssembliesFacade,
  AssemblyToggleItem,
  LibraryData,
  Assembly,
  AssemblyMember,
  BrowserListItem
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { Guid } from 'guid-typescript';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import {
  FieldPath,
  TranslationLanguageChanged,
} from '@hcworkspace/ecui/utils-common';
import { DataType, ColumnInfo, SimpleColumnInfo, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { BsConfirmModalComponent, BsSimpleModalComponent, ConfirmModalData, EmptyStateData, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TableGetRowInfo, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { DropdownItem } from '@hcworkspace/ecui/ui-common';
import { MoreKeys } from '@hcworkspace/ecui/ui-common';
import { TableComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FormulaDefinitionChanges } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { AssemblyMemberType, AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { takeUntil } from 'rxjs/operators';
import { FormulaEngineManager, VariableUtilities } from '@hcworkspace/ecui/shared/formulas/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchy } from '../../../wbs-type.interface';
import { ButtonTypes } from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { AssembliesFormulaCalculatorComponent } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/feature';
import { EditFormulaDefinitionComponent } from '../edit-formula-definition/edit-formula-definition.component';
import { EditAssemblyMemberComponent } from '../edit-member/edit-member.component';
import { EditVariableComponent } from '../edit-variable/edit-variable.component';

// This is a poorly named component.  It should (at minumum) be EditAssemblyContainerComponent and 
// <edit-assembly-container>, that is to say, not use the plural.  It should be renamed at some point.
//
@Component({
  selector: 'edit-assemblies-container',
  templateUrl: './edit-assemblies-container.component.html',
  styleUrls: ['./edit-assemblies-container.component.scss'],
  imports: [
    CommonModule,
    TranslocoModule,
    UiCommonModule,
    TwineSharedComponentsModule,
    AssembliesFormulaCalculatorComponent,
    EditFormulaDefinitionComponent,
    EditAssemblyMemberComponent,
    EditVariableComponent,
  ],
})
export class EditAssembliesContainerComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild(TableComponent) tableComponent: TableComponent;
  @ViewChild('assemblyMemberDeleteConfirmModal') assemblyMemberDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('assemblyVariableDeleteConfirmModal') assemblyVariableDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('assemblyVariableDeleteNotAllowedModal') assemblyVariableDeleteNotAllowedModal: BsSimpleModalComponent;

  @Input() assemblyToggleItem: AssemblyToggleItem;
  @Input() library: LibraryData;
  @Input() isDisableButton = false;

  protected sidePanelHeight = signal(800);
  @ViewChild("sidePanelContainer", { static: false }) sidePanelContainer: ElementRef;

  assembly: Assembly;

  @Output() assemblyChange: EventEmitter<Assembly> = new EventEmitter<Assembly>();
  @Output() wbsLoaded = new EventEmitter<boolean>();
  assemblyMember: AssemblyMember;
  assemblyMembers: AssemblyMember[] = [];
  formulaDefinitionChanges: FormulaDefinitionChanges;
  assemblyVariable: Variable;
  assemblyVariables: Variable[] = [];
  attributeWbsTypeIds: string[] = [];
  showEditMemberPanel: boolean;
  showEditVariablePanel: boolean;
  showCalculatorPanel = false;
  noAssemblyMembersSelected = true;

  public memberTypeTextMap: ValueToText[];
  public membersColumnInfos: ColumnInfo[] = [];
  public variablesColumnInfos: ColumnInfo[] = [];
  emptyStateDataVariables: EmptyStateData;
  emptyStateDataMembers: EmptyStateData;
  assemblyMemberLabel = "assemblyMember";
  assemblyVariableLabel = "variable";
  isVariableAddDisabled = false;
  moreMenuItems: DropdownItem[] = [];
  deleteDefinedMember: AssemblyMember;
  deleteDefinedVariable: Variable;

  selectedMemberRow: AssemblyMember;
  selectedMemberIsNew = false;
  selectedVariableRow: Variable;
  selectedVariableIsNew = false;
  updateVariable = false;
  deleteMember = false;
  units: UnitWithCode[];
  tableGetRowInfo: TableGetRowInfo;
  collapseChildWbsLists: Subject<any> = new Subject();
  formulaDefinitionHasError = false;
  private translationLanguageChanged: TranslationLanguageChanged;
  private variableUtilities: VariableUtilities;
  private ngUnSubscribe = new Subject<void>();
  private _flatWbsTypes: WbsHierarchy[] = [];
  private _hierWbsTypes: WbsHierarchy[] = [];
  unitByCodeRepository = new RepositoryByKey<UnitWithCode>("code");
  formulaForCalculator: Formula;
  private testCalculationLabel = "";
  public chooseItemDialogLabel = "";
  protected buttonTypePrimary = ButtonTypes.Primary;

  getFormulaForCalculator() {
    if (this.assembly) {
      const formulaForCalculator = new Formula();
      formulaForCalculator.id = this.assembly.id;
      formulaForCalculator.formulaDefinition = this.assembly.formulaDefinition;
      formulaForCalculator.formulaMetaData = new FormulaMetaData(this.assembly.formulaMetaData);
      formulaForCalculator.unit = this.assembly.unit;
      formulaForCalculator.variables = this.assembly.variables ? [...this.assembly.variables] : [];

      return formulaForCalculator;
    }
    return null;
  }

  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string,
    valueToTextMap?: any,
    displayAsIcon?: boolean
  ): ColumnInfo {
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, "", format);

    columnInfo.label = label;
    columnInfo.valueToTextMap = valueToTextMap;
    columnInfo.displayAsIcon = displayAsIcon;

    return columnInfo;
  }

  createTypeTextMaps() {
    this.memberTypeTextMap = [
      { value: AssemblyMemberType.Item, text: this.translate("normalMemberTypeColumn") },
      { value: AssemblyMemberType.Lookup, text: this.translate("lookupMemberTypeColumn") },
      { value: AssemblyMemberType.PickItem, text: this.translate("pickItemMemberTypeColumn") },
      { value: AssemblyMemberType.PickList, text: this.translate("pickListMemberTypeColumn") }
    ];
  }

  createColumnInfos() {
    this.membersColumnInfos = [
      this.createColumnInfo(
        FieldPath.nameof<AssemblyMember>("memberType"),
        this.translate("typeColumnLabel"),
        30,
        DataType.String,
        "",
        this.memberTypeTextMap
      ),
      this.createColumnInfo(FieldPath.nameof<AssemblyMember>("costLibraryItemCode"), this.translate("itemCodeColumnLabel"), 30, DataType.String),
      this.createColumnInfo(FieldPath.nameof<AssemblyMember>("description"), this.translate("descriptionColumnLabel"), 70, DataType.String),
      this.createColumnInfo(
        FieldPath.nameof<AssemblyMember>("formulaDefinition"),
        this.translate("formulaColumnLabel"),
        20,
        DataType.String,
        "",
        [{ value: true, text: "check" }],
        true
      ),
      this.createColumnInfo(FieldPath.nameof<AssemblyMember>("unit"), this.translate("formulaUnitColumnLabel"), 35, DataType.String)
    ];

    const formatNumbers = "V8:Z-";
    this.variablesColumnInfos = [
      this.createColumnInfo(FieldPath.nameof<Variable>("name"), this.translate("nameColumnLabel"), 120, DataType.String),
      this.createColumnInfo(FieldPath.nameof<Variable>("unit"), this.translate("unitColumnLabel"), 20, DataType.String),
      this.createColumnInfo(FieldPath.nameof<Variable>("initialValue"), this.translate("initialValueColumnLabel"), 20, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.nameof<Variable>("minimum"), this.translate("minimumColumnLabel"), 20, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.nameof<Variable>("maximum"), this.translate("maximumColumnLabel"), 20, DataType.Number, formatNumbers),
      this.createColumnInfo(FieldPath.makeObjectPath(FieldPath.nameof<Variable>("choices"), "length"), this.translate("choicesColumnLabel"), 20, DataType.Number, formatNumbers)
    ];
  }

  get selectedWbsHierarchies(): WbsHierarchy[] {
    this._hierWbsTypes = [];
    if (this.library.wbsHierarchies) {
      this._hierWbsTypes = this.library.wbsHierarchies.filter(wh => wh.wbsTypes.length > 1);
    }

    return this._hierWbsTypes;
  }

  get selectedFlatWbsTypes(): WbsHierarchy[] {
    this._flatWbsTypes = [];
    if (this.library.wbsHierarchies) {
      this._flatWbsTypes = this.library.wbsHierarchies.filter(wh => wh.wbsTypes.length <= 1);
    }

    return this._flatWbsTypes;
  }

  // this seems to be used for empty state error
  get wbsTypes() {
    return this.library.wbsTypes;
  }

  @Input("assembly") set setAssembly(assemblyValue: Assembly) {
    if (assemblyValue) {
      this.assembly = assemblyValue.clone();

      // we now get refreshed from the parent with assembly data which might not be what we have locally,
      // so we have to reset the "current" member or the "current" variable if there is one.
      const currentMemberId = this.selectedMemberRow?.id;
      const currentVariableId = this.selectedVariableRow?.id;
      
      if (this.assembly.formulaDefinition === undefined) {
        this.assembly.formulaDefinition = "";
      }

      // easier to work with an empty array of choices 
      this.assembly.variables.forEach(variable => {
        if (!variable.choices) {
          variable.choices = [];
        }
      });

      this.assemblyVariables = [...this.assembly.variables].sort((a, b) => a.order - b.order);

      if (currentVariableId) {
        const currentVariable = this.assemblyVariables.find(v => v.id === currentVariableId);
        if (currentVariable) {
          this.selectVariable(currentVariable);
        }
      }         

      this.initializeAssemblyMembers();
      if (currentMemberId) {
        const currentMember = this.assemblyMembers.find(m => m.id === currentMemberId);
        if (currentMember) {
          this.selectMember(currentMember);
        }
      }
 
      this.doAssemblyValidate(this.assembly);
    }

    this.formulaForCalculator = this.getFormulaForCalculator();
  }

  @Input() set removeWbsHierarchyIds(ids: string[]) {
    if (ids) {
      if (this.assembly?.wbsItemsByCode) {
        Object.keys(this.assembly.wbsItemsByCode).forEach(key => {
          const wbsItem = this.assembly.wbsItemsByCode[key];
          //save change to db
          const patch = new JsonPatch();
          ids.forEach(i => {
            if (wbsItem?.id && i === wbsItem.wbsType.wbsHierarchyId) {
              patch.replace('WorkBreakDownIds/' + wbsItem.wbsType.code, '');
              if (patch.items.length > 0) {
                this.assembliesFacade.updateAssembly(this.assemblyToEdit.id, patch);
                delete this.assembly.wbsItemsByCode[wbsItem.wbsType.code];
              }
            }
          })
        });
      }
      this.wbsLoaded.emit(true);
    }
  }

  setupTitleBarItem() {
    const title = this.translation.translate("costLibrary.editAssembly");
    this.titleBarService.titleBarMode = TitleBarMode.Name;
    this.titleBarService.setTitleBarItem({name: title, id: ""});
  }

  formulaMemberIconInfo = (item: AssemblyMember): { iconName: string; iconColor: string } => {
    return FormulaMetaData.getIconInfo(item.formulaDefinition, item.formulaMetaData);
  };

  public get assemblyToEdit(): Assembly {
    return this.assembly ? this.assembly : undefined;
  }

  constructor(
    private translation: TranslocoService,
    private readonly unitRepository: UnitRepository,
    private assembliesFacade: AssembliesFacade,
    private formulaEngineManager: FormulaEngineManager,
    private assemblyFormulaRepository: AssemblyFormulaRepository,
    private readonly _snackbarService: SnackbarService,
    private readonly titleBarService: TitleBarService,
  ) {
    this.unitRepository.getUnits().subscribe(units => {
      this.units = units;
      this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
    });

    this.tableGetRowInfo = new TableGetRowInfo();
    this.tableGetRowInfo.getIconInfo = (row: AssemblyMember) => this.formulaMemberIconInfo(row);

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
  }

  languageChanged() {
    this.variableUtilities = new VariableUtilities(this.translation);
    this.createTypeTextMaps();
    this.createColumnInfos();
    this.loadMemberMoreMenuItems();
    this.initializeEmptyStates();
    this.testCalculationLabel = this.translation.translate("editFormula.testCalculation"); 
    this.chooseItemDialogLabel = this.translation.translate("addFromCostLibraryBrowser.chooseItemToAddForAssembly");
    this.setupTitleBarItem();
  }

  initializeEmptyStates() {
    this.emptyStateDataVariables = new EmptyStateData();
    this.emptyStateDataVariables.icon = "empty-variable-member.svg";
    this.emptyStateDataVariables.title = this.translation.translate("editFormula.emptyCard.noVariable1");
    this.emptyStateDataVariables.innerText = this.translation.translate("editFormula.emptyCard.noVariable2");

    this.emptyStateDataMembers = new EmptyStateData();
    this.emptyStateDataMembers.icon = "empty-variable-member.svg";
    this.emptyStateDataMembers.title = this.translation.translate("costLibrary.createAssembly.emptyCard.noMembers1");
    this.emptyStateDataMembers.innerText = this.translation.translate("costLibrary.createAssembly.emptyCard.noMembers2");
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.ngUnSubscribe.next();
    this.titleBarService.clear();
  }

  ngOnInit() {
    this.assembliesFacade.updatedAssembly$.pipe(takeUntil(this.ngUnSubscribe)).subscribe(updatedAssembly => {
      if (updatedAssembly) {
        // TODO when we have patch on the service working
        console.log("EditAssembliesContainerComponent this.assembliesFacade.updatedAssembly$ called")
      }
    });

    this.assembliesFacade?.updateAssemblyError$?.pipe(takeUntil(this.ngUnSubscribe)).subscribe(error => {
      if (error) {
        // TODO when we have patch on the service working
        console.log("EditAssembliesContainerComponent this.assembliesFacade.updateAssemblyError$ called")
      }
    });
  }

  ngAfterViewChecked() {
    this.sidePanelHeight.set(this.sidePanelContainer?.nativeElement?.offsetHeight ?? 100);
  }

  public translate(key: string): string {
    return this.translation.translate("costLibrary.createAssembly." + key);
  }

  addNewAssemblyMember() {
    this.assemblyMember = new AssemblyMember();
    this.assemblyMember.updateMember = false;
    this.assemblyMember.id = Guid.create().toString();
    this.assemblyMember.memberType = AssemblyMemberType.Item;
    this.assemblyMember.order = this.assemblyMembers.length;
    this.memberTypeTextMap = [];
    this.selectedMemberRow = this.assemblyMember;
    this.selectedVariableRow = undefined;
    this.assemblyMembers.forEach(element => {
      element.updateMember = true;
    });
    this.assemblyMembers = [...this.assemblyMembers, this.assemblyMember];
    this.selectedMemberIsNew = true;
    this.selectMember(this.assemblyMember);
    this.scrollDown(this.assemblyMemberLabel);
    this.patchAddMember(this.assemblyMember);
    this.createTypeTextMaps();

    // if we don't make the user browse and pick  the item, let's give an empty initial item here
    this.assemblyMember.items = [];
  }

  addNewVariable() {
    this.assemblyVariable = new Variable();
    this.assemblyVariable.name = this.variableUtilities.createDefaultName(this.assemblyVariables);
    this.assemblyVariable.initialValue = 0;
    this.assemblyVariable.minimum = 0;
    this.assemblyVariable.maximum = 0;
    this.assemblyVariable.id = Guid.create().toString();
    this.assemblyVariable.order = this.assemblyVariables.length;
    this.selectedVariableRow = this.assemblyVariable;
    this.selectedMemberRow = undefined;

    this.assemblyVariables = [...this.assemblyVariables, this.assemblyVariable];
    this.selectedVariableIsNew = true;
    this.selectVariable(this.assemblyVariable);
    this.scrollDown(this.assemblyVariableLabel);
    this.patchAddVariable(this.assemblyVariable);
    this.onFormulaDefinitionChanged(this.formulaDefinitionChanges, true);
  }

  onMemberRowClick(event: { row: AssemblyMember}) {
    this.isVariableAddDisabled = false;
    this.selectedMemberIsNew = false;
    this.selectMember(event.row);
  }

  formulaDefinitionSelected() {
    const panelChanged = !this.showCalculatorPanel;
    this.showCalculatorPanel = true;
    this.showEditMemberPanel = false;
    this.noAssemblyMembersSelected = false;
    this.showEditVariablePanel = false;
    this.assemblyMember = undefined;
    this.selectedMemberRow = undefined;
    this.selectedVariableRow = undefined;
    if (panelChanged) {
      this.formulaForCalculator = this.getFormulaForCalculator();
    }
  }

  selectMember(member: AssemblyMember) {
    this.showEditMemberPanel = true;
    this.noAssemblyMembersSelected = false;
    this.showEditVariablePanel = false;
    this.showCalculatorPanel = false;
    this.assemblyMember = member;
    this.selectedMemberRow = this.assemblyMember;
    this.selectedVariableRow = undefined;
  }

  onVariableRowClick(event: {row: Variable}) {
    this.selectedVariableIsNew = false;
    this.selectVariable(event.row);
  }

  selectVariable(variable: Variable) {
    this.showEditVariablePanel = true;
    this.showCalculatorPanel = false;
    this.noAssemblyMembersSelected = false;
    this.showEditMemberPanel = false;
    this.assemblyVariable = variable;
    this.selectedVariableRow = this.assemblyVariable;
    this.selectedMemberRow = undefined;
  }

  onChangeMember(event: { fieldName: string; value: string | number | boolean | object, isAddItem?: boolean }) {
    //const oldValue = this.assemblyMember[event.fieldName];
    this.assemblyMembers.forEach(element => {
      element.updateMember = true;
    });
    if (event.fieldName === FieldPath.nameof<AssemblyMember>("formulaDefinition")) {
      const formulaDefinitionChange = new FormulaDefinitionChanges(this.assemblyMember.id);
      formulaDefinitionChange.formulaDefinition = this.toStringSafe(event.value);
      this.onFormulaDefinitionChanged(formulaDefinitionChange);
    } else if (event.fieldName === FieldPath.nameof<AssemblyMember>("unit")) {
      const formulaDefinitionChange = new FormulaDefinitionChanges(this.assemblyMember.id);
      formulaDefinitionChange.unit = this.toStringSafe(event.value);
      this.onFormulaDefinitionChanged(formulaDefinitionChange, event.isAddItem);
    } else {
      //if (oldValue !== event.value) {
      this.assemblyMember[event.fieldName] = event.value;
      this.patchUpdateMember(this.assemblyMember.id);
    }
  }

  // if a value is not a string - could be undefined, null, a number, etc - then return "".  Otherwise return the value
  toStringSafe(value: any) {
    return typeof value === "string" ? value : "";
  }

  onChangedVariableChoice(event: { code: number, fieldName: string; oldValue: string | number, newValue: string | number }) {
    const choice = this.assemblyVariable.choices.find((c) => c.code === event.code);
    if (choice) {
      let updatedLookupMembers: AssemblyMember[] = [];
      if (event.fieldName === FieldPath.nameof<VariableChoice>("code")) {
        updatedLookupMembers = this.updateMemberLookupTablesOnVariableChoiceCodeChange(this.assemblyMembers, this.assemblyVariable.name, event.code, event.newValue as number);
      } else {
        updatedLookupMembers = this.updateMemberLookupTablesOnVariableChoiceNameChange(this.assemblyMembers, this.assemblyVariable.name, event.code, event.newValue as string);
      }

      choice[event.fieldName] = event.newValue;

      if (updatedLookupMembers?.length) {
        this.patchUpdateMembersAndVariableToAssembly(updatedLookupMembers, this.assemblyVariable);
      } else {
        // we will just replace the whole variable for now, the size of a variable with a typical numebr if choices is pretty small
        this.patchUpdateVariable(this.assemblyVariable.id);
      }
    }
  }

  onReorderedVariableChoice(event: { code: number; order: number }[]) {
    event.forEach((changedChoice) => {
      const choice = this.assemblyVariable.choices.find((c) => c.code === changedChoice.code);
      if (choice) {
        choice.order = changedChoice.order;
      }
    });

    this.assemblyVariable.choices.sort((a,b) => a.order - b.order);
    // we will just replace the whole variable for now, the size of a variable with a typical numebr if choices is pretty small
    this.patchUpdateVariable(this.assemblyVariable.id);
  }

  onAddedVariableChoice(event: VariableChoice) {
    const choice = new VariableChoice();
    Object.assign(choice, event);
    this.assemblyVariable.choices.push(choice);
    // we will just replace the whole variable for now, the size of a variable with a typical numebr if choices is pretty small
    this.patchUpdateVariable(this.assemblyVariable.id);
  }

  onDeletedVariableChoice(event: number ) {
    const code = event;
    const choice = this.assemblyVariable.choices.find((c) => c.code === code);
    if (choice) {
      const updatedLookupMembers = this.updateMemberLookupTablesOnVariableChoiceDelete(this.assemblyMembers, this.assemblyVariable, code);

      this.assemblyVariable.choices.remove(choice);

      if (updatedLookupMembers?.length) {
        this.patchUpdateMembersAndVariableToAssembly(updatedLookupMembers, this.assemblyVariable);
      } else {
        // we will just replace the whole variable for now, the size of a variable with a typical numebr if choices is pretty small
        this.patchUpdateVariable(this.assemblyVariable.id);
      }
    }
  }

  onChangedVariable(event: { id: string, fieldName: string; oldValue: string | number, newValue: string | number }) {
    let validate = false;
    let assemblyChanged = false;
    let assemblyMembersChanged = false;
    let patch = new JsonPatch();
    let patchVariableIndex = this.assemblyVariables.findIndex(v => v.id === event.id);
    let updatedLookupMembers: AssemblyMember[] = [];

    if (event.fieldName === FieldPath.nameof<Variable>("name")) {
      const formulaNames = []; // TODO
      const oldName = this.toStringSafe(event.oldValue);
      const newName = this.toStringSafe(event.newValue);
      let formulaDefinition = "";
      let formulaMetaData: FormulaMetaData;
      let patchAssembly = false;

      this.updateVariable = true;

      updatedLookupMembers = this.updateMemberLookupTablesOnVariableNameChange(this.assemblyMembers, oldName, newName);      

      formulaMetaData = new FormulaMetaData(this.assembly.formulaMetaData);
      if (formulaMetaData.hasDefinitionError) {
        validate = true;
      }

      formulaDefinition = FormulaTools.updateDefinitionOnVariableRename(
        this.assemblyVariables,
        formulaNames,
        this.assembly.formulaDefinition,
        formulaMetaData,
        oldName,
        newName
      );

      let variableIndex = formulaMetaData.variablesUsed.findIndex(variable => variable === oldName);
      if (variableIndex > -1) {
        formulaMetaData.variablesUsed[variableIndex] = newName;
        patchAssembly = true;
      }

      if (this.assembly.formulaDefinition !== formulaDefinition) {
        patchAssembly = true;
      }

      if (patchAssembly) {
        assemblyChanged = true;
        this.assembly.formulaDefinition = formulaDefinition;
        this.assembly.formulaMetaData = new FormulaMetaData(formulaMetaData);
        patch.replace(FieldPath.nameof<Assembly>("formulaDefinition"), this.assembly.formulaDefinition);            
        patch.replace(FieldPath.nameof<Assembly>("formulaMetaData"), this.assembly.formulaMetaData);            
      }

      if (this.assemblyMembers) {
        this.assemblyMembers.forEach(member => {
          let patchMember = false;

          formulaMetaData = new FormulaMetaData(member.formulaMetaData);
          if (formulaMetaData.hasDefinitionError) {
            validate = true;
          }

          formulaDefinition = FormulaTools.updateDefinitionOnVariableRename(
            this.assemblyVariables,
            formulaNames,
            member.formulaDefinition,
            formulaMetaData,
            oldName,
            newName
          );

          variableIndex = formulaMetaData.variablesUsed.findIndex(variable => variable === oldName);
          if (variableIndex > -1) {
            formulaMetaData.variablesUsed[variableIndex] = newName;
            patchMember = true;
          }

          if (member.formulaDefinition !== formulaDefinition) {
            patchMember = true;
          }

          if (patchMember) {
            assemblyMembersChanged = true;
            member.formulaDefinition = formulaDefinition;
            member.formulaMetaData = new FormulaMetaData(formulaMetaData);

            const index = this.assemblyMembers.indexOf(member);
            const path = FieldPath.nameof<Assembly>("members") + "/";
            patch.replace(path + index + FieldPath.nameof<AssemblyMember>("formulaDefinition"), member.formulaDefinition);            
            patch.replace(path + index + FieldPath.nameof<AssemblyMember>("formulaMetaData"), member.formulaMetaData);            
          }
        });
      }
    } else if (event.fieldName === FieldPath.nameof<Variable>("unit")) {
      const oldUnit = this.toStringSafe(event.oldValue);
      const newUnit = this.toStringSafe(event.newValue);

      const unitFrom = this.units.find(u => u.code === oldUnit);
      const unitTo = this.units.find(u => u.code === newUnit);
      const formulaMetaData = new FormulaMetaData(this.assembly.formulaMetaData);
      this.formulaDefinitionHasError = formulaMetaData.errors?.length > 0;
      if (unitFrom && unitTo && unitFrom.unitTypeDefinition === unitTo.unitTypeDefinition && !this.formulaDefinitionHasError) {
        validate = false;
      } else {
        validate = true;
      }

      this.updateVariable = true;
    } else {
      this.updateVariable = true;
    }

    if (this.assemblyVariable[event.fieldName] != event.newValue) {
      this.assemblyVariable[event.fieldName] = event.newValue;
      patch.replace(FieldPath.nameof<Assembly>("variables") + "/" + patchVariableIndex, this.assemblyVariable);
    }

    if (!validate) {
      this.assembly.variables = this.assemblyVariables;
      if (assemblyMembersChanged && this.assembly) {
        this.assembly.members = this.assemblyMembers;
      }
    } else {
      this.doAssemblyValidate(this.assembly);
      this.assembly.variables = this.assemblyVariables;
      if (assemblyMembersChanged && this.assembly) {
        this.assembly.members = this.assemblyMembers;
      }
    }

    if (updatedLookupMembers?.length) {
      this.patchUpdateMembersAndVariableToAssembly(updatedLookupMembers, this.assemblyVariable);
    } else if (patch.items.length > 0) {
      this.patchUpdateToAssembly(this.assembly.id, patch);
    }
  }

  updateMemberLookupTablesOnVariableNameChange(members: AssemblyMember[], oldName: string, newName: string): AssemblyMember[] {
    const changedMembers: AssemblyMember[] = [];

    members?.forEach((member) => {
      let changed = false;

      member.items?.forEach((item) => {
        item.specifications?.forEach((spec) => {
          if (spec.variableName === oldName) {
            spec.variableName = newName;
            changed = true;
          }
        });
      });

      // outside the items loop - a lookup member with variables assigned but no items yet still needs its lookupVariables renamed
      const index = member.lookupVariables ? member.lookupVariables.indexOf(oldName) : -1;
      if (index >= 0) {
        member.lookupVariables[index] = newName;
        changed = true;
      }

      if (changed) {
        changedMembers.push(member);
      }
    });

    return changedMembers;
  }

  updateMemberLookupTablesOnVariableChoiceNameChange(members: AssemblyMember[], variableName: string, code: number, newName: string): AssemblyMember[] {
    const changedMembers: AssemblyMember[] = [];

    members?.forEach((member) => {
      let changed = false;

      member.items?.forEach((item) => {
        item.specifications?.forEach((spec) => {
          if (spec.variableName === variableName && spec.choiceCode === code) {
            spec.choiceName = newName;
            changed = true;
          }
        });
      });

      if (changed) {
        changedMembers.push(member);
      }
    });

    return changedMembers;
  }

  private updateMemberLookupTablesOnVariableChoiceCodeChange(members: AssemblyMember[], variableName: string, code: number, newCode: number): AssemblyMember[] {
    const changedMembers: AssemblyMember[] = [];

    members?.forEach((member) => {
      let changed = false;

      member.items?.forEach((item) => {
        item.specifications?.forEach((spec) => {
          if (spec.variableName === variableName && spec.choiceCode === code) {
            spec.choiceCode = newCode;
            changed = true;
          }
        });
      });

      if (changed) {
        changedMembers.push(member);
      }
    });

    return changedMembers;
  }

  updateMemberLookupTablesOnVariableChoiceDelete(members: AssemblyMember[], variable: Variable, code: number): AssemblyMember[] {
    const changedMembers: AssemblyMember[] = [];

    members?.forEach((member) => {
      let changed = false;

      if (member.items) {
        // an item with a specification for the deleted choice belongs to a lookup cell that no longer exists,
        // so remove the whole item - stripping just the specification would leave the item matching other cells
        const items = member.items.filter((item) => !item.specifications?.some((spec) => spec.variableName === variable.name && spec.choiceCode === code));
        if (items.length !== member.items.length) {
          member.items = items;
          changed = true;
        }
      }

      if (variable.choices.length === 0 || (variable.choices.length === 1 && variable.choices[0].code === code)) {
        // we are deleting the last choice for this variable, so we need to remove the variable name from lookupVariables
        if (member.lookupVariables?.includes(variable.name)) {
          member.lookupVariables.remove(variable.name);
          changed = true;
        }
      }

      if (changed) {
        changedMembers.push(member);
      }
    });

    return changedMembers;
  }

  get costLibraryItems() {
    return this.library?.items ?? [];
  }

  onSetMemberItem(assemblyMemberAddedFromTakeoffItem: BrowserListItem) {
    this.assemblyMember.code = assemblyMemberAddedFromTakeoffItem.code;
    this.assemblyMember.description = assemblyMemberAddedFromTakeoffItem.description ?? "";
    this.assemblyMember.costLibraryItemCode = assemblyMemberAddedFromTakeoffItem.code;
    this.assemblyMember.costLibraryItemDescription = assemblyMemberAddedFromTakeoffItem.description;

    if (assemblyMemberAddedFromTakeoffItem.id) {
      const item = new AssemblyMemberItem();
      item.itemId = assemblyMemberAddedFromTakeoffItem.id;
      item.costLibraryItemCode = assemblyMemberAddedFromTakeoffItem.code;
      item.costLibraryItemDescription = assemblyMemberAddedFromTakeoffItem.description;
      item.costLibraryItemUnit = assemblyMemberAddedFromTakeoffItem.unit;

      this.assemblyMember.items = [item];
    } else {
      // "Clear" emits an empty BrowserListItem (no id). A Pick Item member with no
      // default must hold an empty array (per MEPTW-5419), not a phantom item with an
      // empty itemId that could later be mistaken for a real default.
      this.assemblyMember.items = [];
    }
    this.assemblyMember.unit = assemblyMemberAddedFromTakeoffItem.unit ?? "";
    const changes = new FormulaDefinitionChanges(this.assemblyMember.id);
    changes.unit = this.assemblyMember.unit ?? "";
    this.onFormulaDefinitionChanged(changes, true);
    this.patchUpdateMember(this.assemblyMember.id);
  }

  onUpdateMemberItem(member: AssemblyMember) {
    Object.assign(this.assemblyMember, member);
    this.patchUpdateMember(this.assemblyMember.id);
  }

  scrollDown(cardName: string) {
    const tableName = cardName === this.assemblyMemberLabel ? "assemblyMemberTable" : "assemblyVariableTable";
    setTimeout(() => {
      const element = document.getElementById(tableName);
      if (element) {
        element.scrollTop = element.scrollHeight;
      }
    });
  }

  public saveAssembly() {
    // flush assemblyVariables into assembly.variables before saving as changes to variables are made to the assemblyVariables
    // and not directly to the assembly.variables to avoid frozen store issues
    if (this.assembly) {
      this.assembly.variables = this.assemblyVariables.map(v => Variable.clone(v));
      this.assembly.members = this.assemblyMembers.map(m => m.clone());
    }

    this.assemblyFormulaRepository.deleteAssembly(this.assembly); // delete so that it will will reload if needed (e.g Takeoff Calc)
    if (this.assembly) {
      this.assembliesFacade.addAssembly(this.assembly.toDto());
    }

    if (this.assembly?.variables) {
      //this.assemblyVariables = this.assembly.variables.map(v => Variable.clone(v));
      // Keep assemblyVariable in sync with the fresh mutable clones to avoid frozen NgRx store references
      if (this.assemblyVariable) {
        const updatedVar = this.assemblyVariables.find(v => v.id === this.assemblyVariable.id);
        if (updatedVar) {
          this.assemblyVariable = updatedVar;
          this.selectedVariableRow = updatedVar;
        }
      }
    }

    if (this.updateVariable) {
      // the formula definitions are listening to for variable changes, so we need to create a whole new array to trigger change
      this.updateVariable = false;
      this.initializeAssemblyMembers();
    }
  }

  patchUpdateMembersAndVariableToAssembly(members: AssemblyMember[], variable: Variable) {
    this.saveAssembly(); // patch is not working on the service, so until it is fixed, we just save the whole assembly
  }

  patchUpdateToAssembly(id: string, patch: JsonPatch) {
    //this.assembliesFacade.updateAssembly(id, patch);
    this.saveAssembly(); // patch is not working on the service, so until it is fixed, we just save the whole assembly
  }

  // this sends a patch to replace an entire variable - this does not patch fields within a variable
  patchUpdateVariable(id: string) {
    this.assembly.variables = [...this.assemblyVariables];

    const variable = this.assembly.variables.find((variable) => variable.id === id);
    const index = this.assembly.variables.indexOf(variable);
    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("variables") + "/";

    patch.replace(path + index, Variable.clone(variable));
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchAddVariable(variable: Variable) {
    this.assembly.variables = [...this.assemblyVariables];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("variables") + "/";
    patch.add(path + "-", Variable.clone(variable));
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchDeleteVariable(index: number) {
    this.assembly.variables = [...this.assemblyVariables];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("variables") + "/";
    patch.remove(path + index);
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchReorderVariable(previousIndex: number, currentIndex: number) {
    this.assembly.variables = [...this.assemblyVariables];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("variables") + "/";
    patch.move(path + currentIndex, path + previousIndex);

    // the variables should already be in order in the array
    this.assemblyVariables.forEach((variable, index) => {
      variable.order = index + 1; // we consider an order of 0 as not initialzed, so we start at 1
      patch.replace(path + index + "/order", variable.order);
    });

    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  // this sends a patch to replace an entire member - this does not patch fields within a member
  patchUpdateMember(id: string) {
    this.assemblyMembers = [...this.assemblyMembers];

    const member = this.assemblyMembers.find((member) => member.id === id);
    const index = this.assemblyMembers.indexOf(member);
    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("members") + "/";
    patch.replace(path + index, member.clone());
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchAddMember(member: AssemblyMember) {
    this.assemblyMembers = [...this.assemblyMembers];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("members") + "/";
    patch.add(path + "-", member.clone());
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchDeleteMember(index: number) {
    this.assemblyMembers = [...this.assemblyMembers];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("members") + "/";
    patch.remove(path + index);
    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  patchReorderMember(previousIndex: number, currentIndex: number) {
    this.assemblyMembers = [...this.assemblyMembers];

    const patch = new JsonPatch();
    const path = FieldPath.nameof<Assembly>("members") + "/";
    patch.move(path + currentIndex, path + previousIndex);

    this.assemblyMembers.forEach((item, index) => {
      item.order = index + 1; // we consider an order of 0 as not initialzed, so we start at 1
      patch.replace(path + index + "/order", item.order);
    });

    this.patchUpdateToAssembly(this.assembly.id, patch);
  }

  collapseWbsLists() {
    this.collapseChildWbsLists.next(1);
  }

  // the "changes" object passed in has an id and then any of its other propeties set or undefined.  The undefined
  // ones are not applied, but the set properties are applied.
  onFormulaDefinitionChanged(changes: FormulaDefinitionChanges, isAddItem?: boolean) {
    let formula: { id: string; formulaDefinition: string; unit: string; formulaMetaData: FormulaMetaData };
    let validate = false;
    this.formulaDefinitionChanges = changes;
    if (changes) {
      if (this.assembly && changes.id === this.assembly.id) {
        formula = this.assembly;
      } else if (this.assembly && this.assemblyMembers) {
        formula = this.assemblyMembers.find(m => m.id === changes.id);
      }

      if (formula) {
        let formulaMetaData = new FormulaMetaData(formula.formulaMetaData);

        if (changes.formulaDefinition !== undefined) {
          validate = changes.id === this.assembly.id;
          formula.formulaDefinition = changes.formulaDefinition.trim();
        }

        if (changes.formulaMetaData != undefined) {
          formula.formulaMetaData = new FormulaMetaData(changes.formulaMetaData);
          formulaMetaData = new FormulaMetaData(formula.formulaMetaData);
          if ( ! formulaMetaData.hasDefinitionError) {
            this.saveAssembly();
          }
        }

        if (changes.unit !== undefined) {
          if ( ! FormulaTools.unitTypesMatch(formula.unit, changes.unit.trim(), this.units)) {
            validate = changes.id === this.assembly.id;
          } // the members  validate themselves

          formula.unit = changes.unit.trim();
        }

        if (validate || formulaMetaData.hasDefinitionError) {
          this.doFormulaValidate(formula, true, isAddItem);
        } else if (!isAddItem) {
          this.saveAssembly();
        }
      }
    }
  }

  get wbsHierarchies() {
    return this.library.wbsHierarchies;
  }

  get showWbs() {
    if (!this.isDisableButton && this.assembly && this.assembly.id) {
      return false;
    } else {
      return true;
    }
  }

  loadMemberMoreMenuItems() {
    this.moreMenuItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate("delete"));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  showAssemblyMemberDeleteConfirmModal() {
    if (this.assemblyMemberDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = "500px";

      data.title = this.translation.translate("costLibrary.deleteMemberModalPopup.deleteConfirmationTitle");
      data.paragraphs = [
        this.translation.translate("costLibrary.deleteMemberModalPopup.deleteConfirmationDescription")
      ];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate("libraries.systemLevelTables.modalPopup.deleteText", {
        keywordToType: keywordToType
      });

      data.cancelText = this.translation.translate("cancel");
      data.okText = this.translation.translate("delete");

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.assemblyMemberDeleteConfirmModal.init(data);
      this.assemblyMemberDeleteConfirmModal.show();
    }
  }

  assemblyMemberDeleteConfirmOk() {
    this.assemblyMemberDelete(this.deleteDefinedMember)
  }

  assemblyMemberDelete(member: AssemblyMember) {
    if (member.id) {
      this.assemblyFormulaRepository.deleteAssemblyMemberById(member.id);
    }

    const index = this.assemblyMembers.indexOf(this.deleteDefinedMember);
    this.assemblyMembers.splice(index, 1);
    //this.membersColumnHeadersLogic.rows = this.assemblyMembers;
    this.assemblyMembers = [...this.assemblyMembers];
    this.handleAssemblyMemberDelete(index);
  }

  moreMenuItemSelectedOnMember(event: { row: AssemblyMember; menuItem: string }) {
    if (event.menuItem === MoreKeys.Delete) {
      this.deleteAssemblyMember(event.row);
    }
  }

  deleteAssemblyMember(row: AssemblyMember) {
    this.deleteMember = true;
    const memberWithDetail = this.assemblyMembers.find(
      i => i.id === row.id && (i.costLibraryItemCode || i.description || i.formulaDefinition || i.unit) !== undefined
    );
    const newMember = (!row.unit && !row.formulaDefinition && !row.description && !row.costLibraryItemCode);

    if (memberWithDetail && !newMember) {
      this.deleteDefinedMember = memberWithDetail;
      this.showAssemblyMemberDeleteConfirmModal();
    } else if (newMember) {
      let member = this.assemblyMembers.find(i => i.id === row.id);

      if (member) {
        const index = this.assemblyMembers.indexOf(member);
        this.assemblyMembers.splice(index, 1);
        //this.membersColumnHeadersLogic.rows = this.assemblyMembers;
        this.assemblyMembers = [...this.assemblyMembers];
        this.handleAssemblyMemberDelete(index);
      } else {
        if (this.assemblyMember.id !== row.id) {
          this.selectedMemberRow = this.assemblyMember;
          this.showEditMemberPanel = true;
        } else {
          this.showEditMemberPanel = false;
          this.noAssemblyMembersSelected = true;
        }
        this.assemblyMembers.remove(row);
        //this.membersColumnHeadersLogic.rows = this.assemblyMembers;
        this.assemblyMembers = [...this.assemblyMembers];
      }
    }
  }

  handleAssemblyMemberDelete(index: number) {
    this.patchDeleteMember(index);
    if (this.assemblyMembers.length === 0) {
      this.selectedMemberRow = undefined;
      this.assemblyMember = undefined;
      this.showEditMemberPanel = false;
      this.noAssemblyMembersSelected = true;
    } else {
      // set focus to the logical member
      if (index >= this.assemblyMembers.length) {
        index = this.assemblyMembers.length - 1;
      }
      this.selectedMemberRow = this.assemblyMembers[index];
      this.assemblyMember = this.selectedMemberRow;
    }
  }

  showAssemblyVariableDeleteConfirmModal() {
    const messageKey = "deleteConfirmationDescription";

    if (this.assemblyVariableDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = "500px";

      data.title = this.translation.translate("costLibrary.deleteVariableModalPopup.deleteConfirmationTitle");
      data.paragraphs = [this.translation.translate("costLibrary.deleteVariableModalPopup." + messageKey)];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate("libraries.systemLevelTables.modalPopup.deleteText", {
        keywordToType: keywordToType
      });

      data.cancelText = this.translation.translate("cancel");
      data.okText = this.translation.translate("delete");

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.assemblyVariableDeleteConfirmModal.init(data);
      this.assemblyVariableDeleteConfirmModal.show();
    }
  }

  assemblyVariableDeleteConfirmOk() {
    this.handleVariableDelete(this.deleteDefinedVariable);
  }

  showVariableUsedByFormulaDeleteNotAllowedModal(assemblyMemberIndex: number) {
    let messageKey = assemblyMemberIndex > 0 ? "deleteConfirmationDescriptionInUseAssemblyMember" : "deleteConfirmationDescriptionInUseAssembly";
    this.showAssemblyVariableDeleteNotAllowedModal(messageKey, {memberIndex: assemblyMemberIndex});
  }

  showVariableUsedByLookupDeleteNotAllowedModal(assemblyMemberIndex: number) {
    let messageKey = "deleteConfirmationDescriptionInUseLookupAssemblyMember";
    this.showAssemblyVariableDeleteNotAllowedModal(messageKey, {memberIndex: assemblyMemberIndex});  
  }

  showAssemblyVariableDeleteNotAllowedModal(messageKey: string, messageParams?: { [key: string]: any }) {
    if (this.assemblyVariableDeleteNotAllowedModal) {
      const data = new ConfirmModalData();
      data.width = "500px";

      data.title = this.translation.translate("costLibrary.deleteVariableModalPopup.deleteNotAllowedTitle");
      data.paragraphs = [this.translation.translate("costLibrary.deleteVariableModalPopup." + messageKey, messageParams)];

      data.okText = this.translation.translate("ok");
      this.assemblyVariableDeleteNotAllowedModal.init(data);
      this.assemblyVariableDeleteNotAllowedModal.show();
    }
  }

  assemblyVariableDeleteNotAllowedOkClick() {
    // nothing to do I guess
  }  

  handleVariableDelete(variable: Variable) {
    let indexOfDeleted = this.assemblyVariables.indexOf(variable);
    let index = indexOfDeleted;
    this.assemblyVariables.splice(index, 1);
    this.noAssemblyMembersSelected = true;
    this.isVariableAddDisabled = false;
    //this.variablesColumnHeadersLogic.rows = this.assemblyVariables;
    this.assemblyVariables = [...this.assemblyVariables];
    if (this.assemblyVariables.length === 0) {
      this.selectedVariableRow = undefined;
      this.assemblyVariable = undefined;
      this.showEditVariablePanel = false;
    } else {
      // set focus to the logical variable
      if (index >= this.assemblyVariables.length) {
        index = this.assemblyVariables.length - 1;
      }
      this.selectedVariableRow = this.assemblyVariables[index];
      this.assemblyVariable = this.selectedVariableRow;
    }

    this.patchDeleteVariable(indexOfDeleted);
  }

  moreMenuItemSelectedOnVariable(event: { row: Variable; menuItem: string }) {
    if (event.menuItem === MoreKeys.Delete) {
      this.deleteAssemblyVariable(event.row);
    }
  }

  deleteAssemblyVariable(row: Variable) {
    const variable = this.assemblyVariables.find(v => v.id === row.id);

    if (!variable) {
      return;
    }

    let formulaMetaData = new FormulaMetaData(this.assembly.formulaMetaData);
    const variableHasDetail = variable.note || variable.minimum || variable.initialValue || variable.maximum || variable.choices?.length;
    let variableInUse = false;
    let variableInUseIndex = 0;
    let variableInUseAsSpecification = false;
    if (formulaMetaData.variablesUsed.find(name => name === variable.name)) {
      variableInUse = true;
    } else if (this.assemblyMembers) {
      for (let member of this.assemblyMembers) {
        ++variableInUseIndex;
        formulaMetaData = new FormulaMetaData(member.formulaMetaData);
        if (formulaMetaData.variablesUsed.find(name => name === variable.name)) {
          variableInUse = true;
          break;
        }

        if (member.memberType === AssemblyMemberType.Lookup && member.lookupVariables?.includes(variable.name)) {
          variableInUseAsSpecification = true;
          break;
        }
      }
    }

    if (variableInUse) {
      this.showVariableUsedByFormulaDeleteNotAllowedModal(variableInUseIndex);
    } else if (variableInUseAsSpecification) {
        this.showVariableUsedByLookupDeleteNotAllowedModal(variableInUseIndex);
    } else if (variableHasDetail) {
      this.deleteDefinedVariable = variable;
      this.showAssemblyVariableDeleteConfirmModal();
    } else {
      this.handleVariableDelete(variable);
    }
  }

  onMembersRowOrderChange(event: { previousIndex: number, currentIndex: number }) {
    this.patchReorderMember(event.previousIndex, event.currentIndex);
  }

  onVariablesRowOrderChange(event: { previousIndex: number, currentIndex: number }) {
    this.patchReorderVariable(event.previousIndex, event.currentIndex);
  }

  get toggle() {
    if (!this.assemblyToggleItem.assemblyMember) {
      if (this.selectedMemberRow) {
        this.selectedMemberRow = undefined;
        this.assemblyMember = undefined;
        this.showEditMemberPanel = false;
        this.noAssemblyMembersSelected = true;
      }
    }

    if (!this.assemblyToggleItem.variable) {
      if (this.selectedVariableRow) {
        this.selectedVariableRow = undefined;
        this.assemblyVariable = undefined;
        this.showEditVariablePanel = false;
        this.noAssemblyMembersSelected = true;
      }
    }
    return this.assemblyToggleItem;
  }

  // Ideally, we do not need to do any validation inless a formula has references to other formulas, but
  // only once everything is fully in place on the service side, include formulaMetaData
  doFormulaValidate(
    value: { id: string; formulaDefinition: string; unit: string; formulaMetaData: FormulaMetaData },
    andSave: boolean, isAddItem?: boolean
  ): void {
    const formula = new Formula();
    formula.id = value.id;
    formula.name = value.id; // use id as name, we will not be reprorting errors using the name
    formula.unit = value.unit;
    formula.formulaDefinition = value.formulaDefinition ? value.formulaDefinition.trim() : "";
    formula.variables = this.assemblyVariables;

    this.formulaEngineManager.validateFormula(formula).subscribe(result => {
      let formulaMetaData = new FormulaMetaData(value.formulaMetaData);
      formulaMetaData.isProcedure = result.isProcedure;
      formulaMetaData.variablesUsed = result.variablesReferenced;
      formulaMetaData.hasDefinitionError = result.errors?.length > 0;
      formulaMetaData.errors = result.errors?.map(e => FormulaEngineManager.errorMessagesToString(e, this.translation));
      if (formulaMetaData.variablesUsed?.length === 0 && !formulaMetaData.hasDefinitionError) {
        formulaMetaData = null;
      }
      value.formulaMetaData = new FormulaMetaData(formulaMetaData);
      if (andSave && !isAddItem) {
        this.saveAssembly();
      }

      this.formulaForCalculator = this.getFormulaForCalculator();
    });
  }

  // Ideally, we do not need to do any validation inless a formula has references to other formulas, but
  // only once everything is fully in place on the service side, include formulaMetaData
  doFormulasValidate(
    values: { id: string; formulaDefinition: string; unit: string; formulaMetaData: FormulaMetaData }[],
    formulaVariables: Variable[]
  ): void {
    values.forEach(value => {
      const formula = new Formula();
      formula.id = value.id;
      formula.name = value.id; // use id as name, we will not be reprorting errors using the name
      formula.unit = value.unit;
      formula.formulaDefinition = value.formulaDefinition ? value.formulaDefinition.trim() : "";
      formula.variables = this.assemblyVariables;
      this.formulaEngineManager.validateFormula(formula).subscribe(result => {
        const formulaMetaDataOld = new FormulaMetaData(value.formulaMetaData);
        const formulaMetaDataNew = new FormulaMetaData(value.formulaMetaData);
        formulaMetaDataNew.isProcedure = result.isProcedure;
        formulaMetaDataNew.variablesUsed = result.variablesReferenced;
        formulaMetaDataNew.hasDefinitionError = result.errors?.length > 0;
        formulaMetaDataNew.errors = result.errors?.map(e =>
          FormulaEngineManager.errorMessagesToString(e, this.translation)
        );

        value.formulaMetaData = new FormulaMetaData(formulaMetaDataNew);
        if (!formulaMetaDataNew.isSame(formulaMetaDataOld)) {
          this.saveAssembly();
          this.formulaForCalculator = this.getFormulaForCalculator();
        }
      });
    });
  }

  doAssemblyValidate(assembly: Assembly): void {
    const values: { id: string; formulaDefinition: string; unit: string; formulaMetaData: FormulaMetaData }[] = [];
    values.push(assembly);
    if (this.assemblyMembers) {
      this.assemblyMembers.forEach(member => values.push(member));
    }
    this.doFormulasValidate(values, this.assemblyVariables);
  }

  initializeAssemblyMembers() {
    if (this.assembly && this.assembly.members) {
      this.assemblyMembers = this.assembly.members
        .map(m => new AssemblyMember(m.toDto(), this.library?.items))
        .sort((a, b) => a.order - b.order);

      this.assemblyMembers.forEach(assemblyMember => {
        if (assemblyMember.formulaDefinition === undefined) {
          assemblyMember.formulaDefinition = "";
        }

        if (assemblyMember.formulaMetaData === undefined) {
          assemblyMember.formulaMetaData = new FormulaMetaData();
        }

        // for any existing members before picks and specs were added, the type should be AssemblyMemberType.Item
        if (assemblyMember.memberType === undefined) {
          assemblyMember.memberType = AssemblyMemberType.Item;
        }
      });
    }
  }

  disableRightPanel() {
    this.showCalculatorPanel = false;
    this.showEditVariablePanel = false;
    this.showEditMemberPanel = false;
    this.noAssemblyMembersSelected = true;
    this.selectedVariableRow = undefined;
    this.selectedMemberRow = undefined;
  }

  // Snackbar stuff
  public showSnackbar(message: string, messageType: SnackbarEntryMessageType, actionType: SnackbarEntryActionType) {
    this._snackbarService.show("Assemblies", messageType, message, actionType);
  }
}
