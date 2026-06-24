import {
  Component,
  ViewChild,
  OnInit,
  OnDestroy,
  ElementRef,
  EventEmitter,
  AfterViewChecked,
  AfterViewInit,
  Input,
  OnChanges,
  SimpleChanges,
  Output,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  TranslationLanguageChanged,
  FocusHelper,
} from '@hcworkspace/ecui/utils-common';
import {
  SnackbarService,
} from '@hcworkspace/ecui/ui-common';
import { AssemblyMember, Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { ItemLookupTable } from './item-lookup-table';
import { SpreadsheetComponent } from '@hcworkspace/ecui/shared/spreadsheet/feature';


@Component({
  // tslint:disable-next-line: component-selector
  selector: "twineworkspace-item-lookup-table",
  templateUrl: "./item-lookup-table.component.html",
  styleUrls: ["./item-lookup-table.component.scss"],
  standalone: false
})
export class ItemLookupTableComponent implements OnDestroy, OnChanges, AfterViewChecked {

  @Input() costLibraryId: string;
  @Input() assemblyMember: AssemblyMember;
  @Input() variables: Variable[] = [];
  @Input() costLibraryItems: Item[] = [];

  @Output() assemblyMemberChanged = new EventEmitter();

  @ViewChild("spreadsheet") spreadsheet: SpreadsheetComponent;

  itemLookupTable = new ItemLookupTable();
  showingUpdateItemBrowserDialog: boolean;
  focusHelper = new FocusHelper();
  specificationVariables: Variable[] = [];
  specificationVariablesSource: { id: string, name: string}[];
  specificationVariablesCheckedItemIds: string[] = [];
  translationLanguageChanged: TranslationLanguageChanged;
  variablesLabel = "";
  variablesPlaceholder = "";

  constructor(
    public translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();
  }

  private translate(key: string, params?: Record<string, any>): string {
    return this.translation.translate("costLibrary.createAssembly.itemLookupTable." + key, params);
  }

  private languageChanged() {
    this.variablesLabel = this.translate("variablesLabel");
    this.variablesPlaceholder = this.translate("variablesPlaceholder");
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnChanges(changes: SimpleChanges) {
    const newItemLookupTable = new ItemLookupTable();
    newItemLookupTable.loadFromAssemblyMember(this.assemblyMember, this.variables, this.costLibraryItems);

    // When we save changes to the assembly, we get some change detection back that 
    // can causes unnecessary refreshing, so skip if we have same itemLookupTable data
    const changed = !this.itemLookupTable.same(newItemLookupTable);

    if (changed) {
      this.itemLookupTable = newItemLookupTable;
    }

    this.initializeVariablesSourceItemLookupTable(this.itemLookupTable, this.variables);
  }
  
  private initializeVariablesSourceItemLookupTable(itemLookupTable: ItemLookupTable, variables: Variable[]) {
    const allSpecVariables = variables.filter((variable) => variable.choices?.length > 0);
    this.specificationVariablesSource = allSpecVariables.map((variable) => { return {id: variable.name, name: variable.name }});
    this.specificationVariablesCheckedItemIds = itemLookupTable.variables.map(v => v.name);
  }

  onSpecificationVariablesChanged() {
    const currentIds = this.itemLookupTable.variables.map(v => v.name);
    let unCheckedIds: string[] = [];
    let checkedIds: string[] = [];

    currentIds.forEach((id) => {
      if ( ! this.specificationVariablesCheckedItemIds.includes(id)) {
        unCheckedIds.push(id)
      }
    });

    this.specificationVariablesCheckedItemIds.forEach((id) => {
      if ( ! currentIds.includes(id)) {
        checkedIds.push(id);
      }
    });

    if (!this.assemblyMember.lookupVariables) {
      this.assemblyMember.lookupVariables = [];
    }

    let changed = false;
    if (checkedIds.length) {
      checkedIds.forEach((variableName) => {
        if (! this.assemblyMember.lookupVariables.find(name => name == variableName)) {
          this.assemblyMember.lookupVariables.push(variableName);
          changed = true;
        }
      });
    } else if (unCheckedIds.length) {
      unCheckedIds.forEach((variableName) => {
        if (this.assemblyMember.lookupVariables.find(name => name == variableName)) {
          this.assemblyMember.lookupVariables.remove(variableName);
          changed = true;
        }
      });
    }

    if (changed) {
      this.itemLookupTable.loadFromAssemblyMember(this.assemblyMember, this.variables, this.costLibraryItems);
      this.saveChangesToAssemblyMember();
    }
  }

  private saveChangesToAssemblyMember() {
    this.itemLookupTable.loadIntoAssemblyMember(this.assemblyMember);
    this.assemblyMemberChanged.emit();
  }  
}

