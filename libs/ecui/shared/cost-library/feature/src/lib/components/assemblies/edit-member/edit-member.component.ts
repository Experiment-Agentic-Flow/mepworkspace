import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy,
  signal,
  ElementRef,
  AfterViewChecked,
  DestroyRef,
  inject,
  SimpleChanges,
  OnChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import {
  AssemblyMember,
  AssemblyDto,
  Item,
  BrowserListItem,
  AssemblyMemberType,
  AssemblyMemberItem,
  AssemblyMemberItemDto,
  BrowserSingleSelectData,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  Variable,
  FormulaTools,
  Formula,
  FormulaMetaData,
  FormulaDefinitionChanges,
} from '@hcworkspace/ecui/shared/formulas/model';
import { FieldPath, FocusHelper, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import {
  BsComponentModalComponent,
  ButtonTypes,
  DropdownItem,
  EmptyStateData,
  MoreKeys,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TableGetRowInfo,
  TextInputLogic,
  UiCommonModule,
} from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { AssembliesFormulaCalculatorComponent } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/feature';
import { EditFormulaDefinitionComponent } from '../edit-formula-definition/edit-formula-definition.component';
import { ItemLookupTableComponent } from '../item-lookup-table/item-lookup-table.component';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';

@Component({
  selector: 'edit-assembly-member',
  templateUrl: './edit-member.component.html',
  styleUrls: ['./edit-member.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    TranslocoModule,
    UiCommonModule,
    TwineSharedComponentsModule,
    AssembliesFormulaCalculatorComponent,
    EditFormulaDefinitionComponent,
    ItemLookupTableComponent,
  ],
})
export class EditAssemblyMemberComponent implements OnInit, OnChanges, OnDestroy, AfterViewChecked {
  @ViewChild('changeMemberBrowserPopup') changeMemberBrowserPopup: BsComponentModalComponent;
  @ViewChild('addPickListMemberPopup') addPickListMemberPopup: BsComponentModalComponent;
  @Input('assemblyMember') set setAssemblyMember(event: AssemblyMember) {
    this.initializeFromAssemblyMember(event);
  }
  @Input('variables') set set_variables(event: Variable[]) {
    this.variables = [...(event ?? [])];

    this.formulaForCalculator = this.getFormulaForCalculator();
  }
  @Input() library: LibraryData;
  @Input('selectGeneralTab') set autoSelectGeneralTab(event: boolean) {
    this.setActiveTabIndex = event ? 0 : -1;
    this.tabSelectionReset.emit(false);
  }
  @Input() isAssemblyNameHasError = false;

  @Output() itemSet = new EventEmitter<BrowserListItem>();
  @Output() memberUpdate = new EventEmitter<AssemblyMember>();
  @Output() fieldChanged = new EventEmitter<{
    fieldName: string;
    value: string | number | boolean | object;
    isAddItem?: boolean;
  }>();
  @Output() tabSelectionReset = new EventEmitter<boolean>();

  @ViewChild('memberPanelContainer', { static: false }) memberPanelContainer: ElementRef;
  private memberPanelHeight = signal(800);
  protected costLibraryItems: Item[] = [];
  assemblyMember = new AssemblyMember();
  variables: Variable[] = [];
  itemLogic: TextInputLogic = new TextInputLogic();
  itemDescriptionLogic: TextInputLogic = new TextInputLogic();
  formulaForCalculator: Formula;
  public focusHelper = new FocusHelper();
  buttonTypePrimary = ButtonTypes.Primary;

  showingChangeMemberBrowserPopup: boolean;
  showingAddPickListBrowserPopup: boolean;
  memberItemsUnitErrorText = '';
  pickListColumnInfos: SimpleColumnInfo[] = [];
  pickListRowMoreMenuItems: DropdownItem[] = [];
  emptyStateDataPickList = new EmptyStateData();
  pickListGetRowInfo = new TableGetRowInfo();
  selectedPickListRow: AssemblyMemberItem;

  backgroundColor = '#FFFFFF';
  itemDescriptionMax = AssemblyDto.constraints.itemDescription.maxLength;
  hasErrorInitially = false;
  setActiveTabIndex = -1;
  units: UnitWithCode[];
  unitByCodeRepository: RepositoryByKey<UnitWithCode>;
  warningMessage = '';
  chooseItemButtonText = '';
  chooseItemButtonTooltip = '';
  clearItemButtonTooltip = '';
  itemLabelText = '';
  itemDescriptionLabelText = '';
  itemDescriptionPlaceholder = '';

  addItemFromDialog: boolean = false;

  private translationLanguageChanged: TranslationLanguageChanged;
  private testCalculationLabel = '';

  protected isMemberTypeItem = true;
  protected isMemberTypePickItem = false;
  protected isMemberTypePickList = false;
  protected isMemberTypeLookup = false;

  memberTypeSource: { id: string; name: string }[] = [];

  selectedMemberTypeId: string;
  protected browserSingleSelectData = new BrowserSingleSelectData();

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private translation: TranslocoService,
    private readonly snackbarService: SnackbarService,
    private formulaEngineManager: FormulaEngineManager,
    private readonly unitRepository: UnitRepository
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.pickListGetRowInfo.getDragDropInfo = (row: AssemblyMemberItem) => this.getPickListMemberDragDropInfo(row);
    this.loadPickListMoreMenu();

    this.languageChanged();
  }

  createPickListColumnInfos() {
    this.pickListColumnInfos = [];
    let label = this.translation.translate('costLibrary.createAssembly.pickListCardItemColumnLabel');
    let columnInfo = new SimpleColumnInfo(FieldPath.nameof<AssemblyMemberItem>('title'), label, DataType.String, 70);
    this.pickListColumnInfos.push(columnInfo);
    label = this.translation.translate('costLibrary.createAssembly.pickListCardUnitColumnLabel');
    columnInfo = new SimpleColumnInfo(
      FieldPath.nameof<AssemblyMemberItem>('costLibraryItemUnit'),
      label,
      DataType.String,
      30
    );
    this.pickListColumnInfos.push(columnInfo);
  }

  loadPickListMoreMenu() {
    this.pickListRowMoreMenuItems.clear();
    let moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.pickListRowMoreMenuItems.push(moreMenuItems);
  }

  setupMemberItemsUnitErrorText() {
    this.memberItemsUnitErrorText = '';
    if (
      (this.isMemberTypePickList || this.isMemberTypeLookup) &&
      this.memberItemsHaveDifferentUnitType(this.assemblyMember.items)
    ) {
      const key = this.isMemberTypePickList ? 'pickListItemsHaveDifferentUnitType' : 'lookupItemsHaveDifferentUnitType';
      this.memberItemsUnitErrorText = this.translation.translate('costLibrary.createAssembly.member.' + key);
    }
  }

  getPickListMemberDragDropInfo = (row: AssemblyMemberItem): { isRowToDrag: boolean } => {
    const dragDropInfo = { isRowToDrag: false };
    dragDropInfo.isRowToDrag = true;

    return dragDropInfo;
  };

  onPickListRowMoreMenu(event: { row: { id: string }; menuItem: string }) {
    const member = event?.row as AssemblyMemberItem;
    if (event?.menuItem === MoreKeys.Delete && member) {
      this.assemblyMember.items.remove(member);
      this.assemblyMember.items = [...this.assemblyMember.items];
      this.assemblyMember.unit = this.assemblyMember.items.length
        ? this.assemblyMember.items[0].costLibraryItemUnit
        : '';
      this.setupMemberItemsUnitErrorText();

      this.memberUpdate.emit(this.assemblyMember);
    }
  }

  onPickListRowOrderChange() {
    this.assemblyMember.items = [...this.assemblyMember.items];
    this.assemblyMember.unit = this.assemblyMember.items.length ? this.assemblyMember.items[0].costLibraryItemUnit : '';

    this.memberUpdate.emit(this.assemblyMember);
  }

  initializeEmptyStates() {
    this.emptyStateDataPickList.isHorizontal = false;
    this.emptyStateDataPickList.icon = 'empty-variable-member.svg';
    this.emptyStateDataPickList.title = this.translation.translate(
      'costLibrary.createAssembly.emptyCard.noPickListMembers'
    );
    this.emptyStateDataPickList.innerText = this.translation.translate(
      'costLibrary.createAssembly.emptyCard.noPickListMembersGuide'
    );
  }

  initMemberTypeSource() {
    this.memberTypeSource = [
      {
        id: AssemblyMemberType.Item.toString(),
        name: this.translation.translate('costLibrary.createAssembly.member.normalMemberType'),
      },
      {
        id: AssemblyMemberType.PickItem.toString(),
        name: this.translation.translate('costLibrary.createAssembly.member.pickItemMemberType'),
      },
      {
        id: AssemblyMemberType.PickList.toString(),
        name: this.translation.translate('costLibrary.createAssembly.member.pickListMemberType'),
      },
      {
        id: AssemblyMemberType.Lookup.toString(),
        name: this.translation.translate('costLibrary.createAssembly.member.lookupMemberType'),
      },
    ];
  }

  languageChanged() {
    this.initMemberTypeSource();
    this.createPickListColumnInfos();
    this.loadPickListMoreMenu();
    this.initializeEmptyStates();
    this.testCalculationLabel = this.translation.translate('editFormula.testCalculation');
    this.initLabelsFromMemberType(this.assemblyMember.memberType);
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  ngOnInit() {
    this.unitRepository
      .getUnits()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((units) => {
        this.units = units;
        this.unitByCodeRepository = this.unitRepository.getRepositoryByKey();
        this.setupMemberItemsUnitErrorText();
        // Units may arrive after the member was first initialized. Recompute so the warning can appear on initial open.
        this.refreshUnitTypeMismatchWarning();
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.library) {
      this.library = changes.library.currentValue;
      this.costLibraryItems = this.library.items ?? [];
      // The library/cost-library items arrive via ngOnChanges, which runs after the assemblyMember input setter.
      this.refreshUnitTypeMismatchWarning();
    }
  }

  ngAfterViewChecked(): void {
    this.memberPanelHeight.set(this.memberPanelContainer?.nativeElement?.offsetHeight ?? 100);
    this.focusHelper.setFocusOnPendingId();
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
    if (assemblyMember) {
      assemblyMember = assemblyMember.clone();
    } else {
      assemblyMember = new AssemblyMember();
    }

    this.assemblyMember = assemblyMember;
    this.itemLogic.value = assemblyMember.title;
    this.itemDescriptionLogic.errorCode = '';
    // Recompute (rather than blindly clear) the unit mismatch warning. When a unit change is saved,
    // the store round-trips a fresh assemblyMember back into this setter; blindly clearing here wiped
    // the warning moments after it was shown.
    this.refreshUnitTypeMismatchWarning();
    this.itemDescriptionLogic.setInitialValue(assemblyMember.description);
    this.formulaForCalculator = this.getFormulaForCalculator();

    this.initFromMemberType(assemblyMember.memberType);
  }

  private onChange(fieldName: string, value: string | number) {
    this.fieldChanged.emit({ fieldName: fieldName, value: value });
  }

  onDescriptionChange() {
    this.onChange(FieldPath.nameof<AssemblyMember>('description'), this.itemDescriptionLogic.value);
  }

  showChangeMemberBrowserPopup() {
    this.browserSingleSelectData = new BrowserSingleSelectData();
    this.browserSingleSelectData.initializeToItemId = this.assemblyMember.items?.length
      ? this.assemblyMember.items[0]?.itemId
      : undefined;
    this.browserSingleSelectData.costLibraryItems = this.costLibraryItems;
    this.browserSingleSelectData.dialogTitle = this.translation.translate(
      'addFromCostLibraryBrowser.chooseItemToUpdateForAssembly'
    );

    if (this.changeMemberBrowserPopup) {
      this.showingChangeMemberBrowserPopup = true;

      this.changeMemberBrowserPopup.show();
    }
  }

  closeChangeMemberBrowserPopup(
    event: { takeoffItems?: BrowserListItem[]; attributeWbsTypeIds?: string[]; wbsItemId?: string },
    confirmClicked: boolean
  ) {
    this.addItemFromDialog = false;
    if (this.changeMemberBrowserPopup) {
      // Hide it first or it'll cover busy spinner
      this.changeMemberBrowserPopup.hide();
    }

    if (confirmClicked && event?.takeoffItems?.length) {
      const takeoffItem = event.takeoffItems[0];
      this.itemLogic.value = takeoffItem.title;
      this.itemDescriptionLogic.value = takeoffItem.description ?? '';
      if (!takeoffItem.isAssembly) {
        const changes = new FormulaDefinitionChanges(this.assemblyMember.id);
        changes.unit = takeoffItem.unit ?? '';
        this.addItemFromDialog = true;
        this.onFormulaDefinitionChanged(changes, takeoffItem.id);
      }
      this.itemSet.emit(takeoffItem);
    }
  }

  openAddPickListMemberBrowserPopup() {
    this.browserSingleSelectData = new BrowserSingleSelectData();
    this.browserSingleSelectData.initializeToItemId = this.assemblyMember.items?.length
      ? this.assemblyMember.items.last().itemId
      : undefined;
    this.browserSingleSelectData.costLibraryItems = this.costLibraryItems;
    this.browserSingleSelectData.dialogTitle = this.translation.translate(
      'addFromCostLibraryBrowser.choosePickListItemForAssembly'
    );

    if (this.addPickListMemberPopup) {
      this.showingAddPickListBrowserPopup = true;

      this.addPickListMemberPopup.show();
    }
  }

  closeAddPickListMemberBrowserPopup(
    event: { takeoffItems?: BrowserListItem[]; attributeWbsTypeIds?: string[]; wbsItemId?: string },
    confirmClicked: boolean
  ) {
    if (this.addPickListMemberPopup) {
      this.showingAddPickListBrowserPopup = false;
      this.addPickListMemberPopup.hide();
    }

    if (confirmClicked && event?.takeoffItems?.length) {
      const takeoffItem = event.takeoffItems[0];
      if (this.assemblyMember.items.find((item) => item.itemId === takeoffItem.id)) {
        this.showSnackbar(
          this.translation.translate('costLibrary.createAssembly.noDuplicatePickListItems'),
          SnackbarEntryMessageType.Warning
        );
      } else {
        const dto = new AssemblyMemberItemDto();
        dto.itemId = takeoffItem.id;
        const memberItem = new AssemblyMemberItem(dto, this.costLibraryItems);
        this.assemblyMember.items.push(memberItem);
        this.assemblyMember.items = [...this.assemblyMember.items];
        this.assemblyMember.unit = this.assemblyMember.items.length
          ? this.assemblyMember.items[0].costLibraryItemUnit
          : '';

        this.setupMemberItemsUnitErrorText();

        this.memberUpdate.emit(this.assemblyMember);
      }
    }
  }

  onAssemblyMemberSpecTableChanged() {
    this.setupMemberItemsUnitErrorText();
    this.memberUpdate.emit(this.assemblyMember);
  }

  // initialize state booleans and label/tooltip/error/etc text
  initFromMemberType(newMemberType: AssemblyMemberType) {
    this.selectedMemberTypeId = newMemberType != undefined ? this.assemblyMember.memberType.toString() : '';
    this.isMemberTypeItem = newMemberType === AssemblyMemberType.Item;
    this.isMemberTypePickItem = newMemberType === AssemblyMemberType.PickItem;
    this.isMemberTypePickList = newMemberType === AssemblyMemberType.PickList;
    this.isMemberTypeLookup = newMemberType === AssemblyMemberType.Lookup;

    this.initLabelsFromMemberType(newMemberType);
  }

  initLabelsFromMemberType(newMemberType: AssemblyMemberType) {
    const prefix = 'costLibrary.createAssembly.member.';
    let keyType = '';
    let singleItemSelection = false;

    switch (newMemberType) {
      case AssemblyMemberType.Item: {
        keyType = 'item';
        singleItemSelection = true;
        break;
      }
      case AssemblyMemberType.PickItem: {
        keyType = 'pickItem';
        singleItemSelection = true;
        break;
      }
      case AssemblyMemberType.PickList: {
        keyType = 'pickList';
        break;
      }

      case AssemblyMemberType.Lookup: {
        keyType = 'lookup';
        break;
      }
    }

    if (singleItemSelection) {
      this.itemLabelText = this.translation.translate(prefix + keyType + 'Label');
      this.chooseItemButtonText = this.translation.translate(prefix + keyType + 'ChooseMemberButtonLabel');
      this.chooseItemButtonTooltip = this.translation.translate(prefix + keyType + 'ChooseMemberButtonTooltip');
      this.clearItemButtonTooltip = this.translation.translate(prefix + keyType + 'ClearMemberButtonTooltip');
    } else {
      this.setupMemberItemsUnitErrorText();
    }

    this.itemDescriptionLabelText = this.translation.translate(prefix + keyType + 'DescriptionLabel');
    this.itemDescriptionPlaceholder = this.translation.translate(prefix + keyType + 'DescriptionPlaceholder');
  }

  onMemberTypeChanged(selectedMemberTypeId: string) {
    // alas the AssemblyMemberType enum is numeric, but our comboboxes prefer string ids
    const newMemberType = parseInt(selectedMemberTypeId);
    if (Number.isNaN(newMemberType) || !this.assemblyMember) return;

    const oldMemberType = this.assemblyMember.memberType;
    const changed = newMemberType !== oldMemberType;
    if (changed) {
      if (oldMemberType === AssemblyMemberType.Lookup && this.assemblyMember.lookupVariables?.length > 0) {
        // force the combobox to reload so it can go back to Lookup
        this.memberTypeSource = [...this.memberTypeSource];
        this.showSnackbar(
          this.translation.translate('costLibrary.createAssembly.lookupTableIsPopulated'),
          SnackbarEntryMessageType.Error
        );
      } else {
        if (newMemberType === AssemblyMemberType.PickList && !this.itemDescriptionLogic.hasValue) {
          this.focusHelper.requestFocusOnId('itemDescription');
        }

        if (oldMemberType === AssemblyMemberType.PickList) {
          if (newMemberType === AssemblyMemberType.Item || newMemberType === AssemblyMemberType.PickItem) {
            if (this.assemblyMember.items.length > 1) {
              this.assemblyMember.items = [this.assemblyMember.items[0]];
            }
            // The Pick List path only fills items[]; sync the member-level display fields
            // from the retained item so the "Item" field and Members-list "Item Code" column
            // don't show stale/empty values after the transition.
            const firstItem = this.assemblyMember.items[0];
            this.assemblyMember.costLibraryItemCode = firstItem?.costLibraryItemCode ?? '';
            this.assemblyMember.costLibraryItemDescription = firstItem?.costLibraryItemDescription ?? '';
          } else if (newMemberType === AssemblyMemberType.Lookup) {
            this.assemblyMember.items = [];
          }
        }

        this.itemLogic.value = this.assemblyMember.title;
        this.assemblyMember.memberType = newMemberType;
        this.initFromMemberType(newMemberType);

        this.memberUpdate.emit(this.assemblyMember);
      }
    }
  }

  onClearMemberItem() {
    this.itemLogic.value = '';
    this.itemDescriptionLogic.value = '';
    const takeoffItem = new BrowserListItem();
    this.itemSet.emit(takeoffItem);
  }

  memberItemsHaveDifferentUnitType(items: AssemblyMemberItem[]): boolean {
    if (!this.units || !items || items.length <= 1) {
      return false;
    }

    const unitCode0 = items[0].costLibraryItemUnit;
    const unit0 = this.units.find((unit) => unit.code === unitCode0);

    const same = items.every((item) => {
      if (unitCode0 === item.costLibraryItemUnit) {
        return true;
      }

      const unit = this.units.find((unit) => unit.code === item.costLibraryItemUnit);
      return unit.unitTypeDisplayName === unit0.unitTypeDisplayName;
    });

    if (same) {
      return false;
    }

    return true;
  }

  // the "changes" object passed in has an id and then any of its other propeties set or undefined.  The undefined
  // ones are not applied, but the set properties are applied.
  onFormulaDefinitionChanged(changes: FormulaDefinitionChanges, assemblyMemberItemId?: string) {
    if (this.assemblyMember && changes.id === this.assemblyMember.id) {
      if (changes.formulaDefinition !== undefined) {
        //this.assemblyMember.formulaDefinition = changes.formulaDefinition;
        this.fieldChanged.emit({
          fieldName: FieldPath.nameof<AssemblyMember>('formulaDefinition'),
          value: changes.formulaDefinition,
        });
      }

      if (changes.unit !== undefined) {
        //this.assemblyMember.unit = changes.unit;
        this.itemUnitTypesMisMatchCheck(changes, assemblyMemberItemId);
        this.fieldChanged.emit({
          fieldName: FieldPath.nameof<AssemblyMember>('unit'),
          value: changes.unit,
          isAddItem: this.addItemFromDialog,
        });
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
    formula.formulaDefinition = formulaDefinition ? formulaDefinition.trim() : '';
    formula.variables = this.variables;

    this.formulaEngineManager.validateFormula(formula).subscribe((result) => {
      let formulaMetaData = new FormulaMetaData(this.assemblyMember.formulaMetaData);
      formulaMetaData.isProcedure = result.isProcedure;
      formulaMetaData.variablesUsed = result.variablesReferenced;
      formulaMetaData.hasDefinitionError = result.errors?.length > 0;
      formulaMetaData.errors = result.errors?.map((e) =>
        FormulaEngineManager.errorMessagesToString(e, this.translation)
      );
      if (formulaMetaData.variablesUsed?.length === 0 && !formulaMetaData.hasDefinitionError) {
        formulaMetaData = null;
      }

      const oldMetaData = this.assemblyMember.formulaMetaData;
      const newMetaData = new FormulaMetaData(formulaMetaData);
      if (!newMetaData.isSame(oldMetaData)) {
        this.assemblyMember.formulaMetaData = newMetaData;
        this.formulaForCalculator = this.getFormulaForCalculator();
        this.fieldChanged.emit({ fieldName: FieldPath.nameof<AssemblyMember>('formulaMetaData'), value: newMetaData });
      }
    });
  }

  private itemUnitTypesMisMatchCheck(changes: FormulaDefinitionChanges, assemblyMemberItemId: string) {
    const costLibraryItem = this.resolveCostLibraryItem(assemblyMemberItemId);
    this.setUnitTypeMismatchWarning(costLibraryItem, changes.unit);
  }

  // Recompute the unit mismatch warning from the current member state. Called on (re)initialization and
  // whenever the units/cost-library items arrive, so the warning reflects the persisted member. Safe to
  // call repeatedly - it is a no-op unless the resulting warning actually changes.
  private refreshUnitTypeMismatchWarning() {
    const costLibraryItem = this.resolveCostLibraryItem(undefined);
    this.setUnitTypeMismatchWarning(costLibraryItem, this.assemblyMember?.unit);
  }

  private resolveCostLibraryItem(assemblyMemberItemId: string): Item {
    if (assemblyMemberItemId !== undefined) {
      return this.costLibraryItems.find((i) => i.id === assemblyMemberItemId);
    } else if (this.assemblyMember && this.assemblyMember.items?.length > 0) {
      return this.costLibraryItems.find((i) => i.id === this.assemblyMember.items[0].itemId);
    }
    return undefined;
  }

  private setUnitTypeMismatchWarning(costLibraryItem: Item, newUnit: string) {
    // An empty/unset formula unit is "not yet specified", not a mismatch - don't warn for it
    // (e.g. after the formula is cleared). Only warn when a real, conflicting unit is present.
    const mismatch =
      costLibraryItem?.takeoffUnit &&
      newUnit &&
      this.units &&
      !FormulaTools.unitTypesMatch(costLibraryItem.takeoffUnit, newUnit, this.units);
    const message = mismatch
      ? this.translation.translate('costLibrary.createAssembly.unitTypeMisMatchErrorMessage', {
          CLItemDesc: costLibraryItem.description,
          CLItemUnit: costLibraryItem.takeoffUnit,
          newUnit: newUnit,
        })
      : '';

    this.warningMessage = message;
  }

  get toolTipItemDescription() {
    return this.itemDescriptionLogic.hasValue ? this.itemDescriptionLogic.value : '';
  }

  get toolTipItem() {
    return this.itemLogic.hasValue ? this.itemLogic.value : '';
  }

  get isItemDescriptionDisabled(): boolean {
    return this.isMemberTypeItem && !this.itemLogic.hasValue && !this.itemDescriptionLogic.value;
  }

  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show('twineworkspace-edit-member', messageType, message, actionType);
  }
}
