import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  inject,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxScrollViewModule, DxButtonModule, DxTooltipModule } from 'devextreme-angular';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Subject, takeUntil } from 'rxjs';
import {
  FilterableItemSelectionEvent,
  FilterableItem,
  FilterCategoryType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Guid } from 'guid-typescript';
import { ManagePropertyRowComponent } from '../manage-property-row/manage-property-row.component';
import { AddCustomPropertyComponent } from '../add-custom-property/add-custom-property.component';

@Component({
  selector: 'mep-manage-property-container',
  templateUrl: './manage-property-container.component.html',
  styleUrls: ['./manage-property-container.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    TranslocoModule,
    AngularSplitModule,
    DxScrollViewModule,
    DxButtonModule,
    DxTooltipModule,
    ManagePropertyRowComponent,
    AddCustomPropertyComponent,
  ],
})
export class ManagePropertyContainerComponent implements OnInit, OnDestroy {
  @Input() activeColumnsList: PropertyInfo[] = [];
  @Input() inactiveColumnsList: PropertyInfo[] = [];

  @Output() managePropertyPopupClosed = new EventEmitter<void>();
  @Output() columnConfigApplied = new EventEmitter<PropertyInfo[]>();
  private unsubscribe$ = new Subject<void>();

  @ViewChild('draggableActiveList') private draggableActiveList!: ManagePropertyRowComponent;

  private readonly modelsFacade = inject(ModelsFacade);
  private readonly translocoService = inject(TranslocoService);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  readonly isCustomPropertiesEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_CustomProperties');
  isInlineEditInProgress = signal(false);
  fixedActiveColumnsList: PropertyInfo[] = [];
  draggableActiveColumnsList: PropertyInfo[] = [];
  fixedColumns = ['itemType', 'itemDescription'];
  modelIdNameList: FilterableItem[];
  filteredInactiveColumnsList: PropertyInfo[];
  originalInactiveColumnsList: PropertyInfo[] = [];
  propertySetsList: FilterableItem[] = [];
  propertyTypesList: FilterableItem[] = [
    {
      id: 'quantityProperties',
      name: this.translocoService.translate('quantityTakeoffUi.filterDropdown.quantityProperties'),
      selected: true,
    },
    {
      id: 'descriptiveProperties',
      name: this.translocoService.translate('quantityTakeoffUi.filterDropdown.descriptiveProperties'),
      selected: true,
    },
  ];

  private currentModelSelection: Set<string> = new Set();
  private currentPropertySetSelection: Set<string> = new Set();
  private currentPropertyTypeSelection: Set<string> = new Set();

  ngOnInit() {
    this.originalInactiveColumnsList = this.inactiveColumnsList.map((col) => ({ ...col }));
    this.filteredInactiveColumnsList = [...this.inactiveColumnsList];
    if (this.activeColumnsList.length > 0) {
      this.fixedActiveColumnsList = this.activeColumnsList.filter((col) => this.fixedColumns.includes(col.id));
      this.draggableActiveColumnsList = this.activeColumnsList.filter(
        (col) => this.fixedColumns.indexOf(col.id) === -1
      );
    }

    this.modelsFacade.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      let modelsList = models.map((model) => {
        model = { ...model };
        return model;
      });
      this.modelIdNameList = modelsList.map((model) => ({
        id: model.id,
        name: model.activeVersion.name,
        selected: true,
      }));
    });
    this.buildPropertySetOptions();
  }

  private buildPropertySetOptions(): void {
    // Build property sets from ORIGINAL inactive columns.
    const columnsForPropertySets =
      this.currentModelSelection.size === 0
        ? this.originalInactiveColumnsList
        : this.originalInactiveColumnsList.filter((col) => this.currentModelSelection.has(col.modelId));

    if (!columnsForPropertySets || columnsForPropertySets.length === 0) {
      this.propertySetsList = [];
      return;
    }

    const uniqueSetNames = [
      ...new Set(columnsForPropertySets.map((item) => item.setName).filter((setName): setName is string => !!setName)),
    ];

    this.propertySetsList = uniqueSetNames.map((setName) => ({
      id: setName,
      name: setName,
      selected: true,
    }));
  }

  closeManagePropertyPopup() {
    this.managePropertyPopupClosed.emit();
  }

  activateColumn(columnName: string) {
    const activatedColumn = this.inactiveColumnsList?.find((col) => col.id === columnName);
    if (!activatedColumn) return;
    this.inactiveColumnsList = this.inactiveColumnsList.filter((col) => col.id !== columnName);
    this.filteredInactiveColumnsList = this.filteredInactiveColumnsList.filter((col) => col.id !== columnName);
    this.activeColumnsList = [...this.activeColumnsList, { ...activatedColumn, activatedDate: new Date() }];
    this.categorizeActiveColumn(columnName);
    if (!this.fixedColumns.includes(columnName)) {
      this.draggableActiveList?.scrollToBottom();
    }
  }

  deactivateColumn(columnName: string) {
    // Check if the active column list has more than one column before allowing deactivation
    // This prevents the user from deactivating all columns, which could lead to an empty table
    if (this.activeColumnsList.length > 1) {
      this.removeFromCategoryList(columnName);
      let columnIndex = this.activeColumnsList?.findIndex((col) => col.id === columnName);
      let inactiveItem = this.activeColumnsList.splice(columnIndex, 1);
      this.inactiveColumnsList.push(inactiveItem[0]);
    }
  }

  private categorizeActiveColumn(columnName: string) {
    const column = this.activeColumnsList.find((col) => col.id === columnName);
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList = [...this.fixedActiveColumnsList, column];
    } else {
      this.draggableActiveColumnsList = [...this.draggableActiveColumnsList, column];
    }
  }

  private removeFromCategoryList(columnName: string) {
    if (this.fixedColumns.includes(columnName)) {
      this.fixedActiveColumnsList = this.fixedActiveColumnsList.filter((col) => col.id !== columnName);
    } else {
      this.draggableActiveColumnsList = this.draggableActiveColumnsList.filter((col) => col.id !== columnName);
    }
  }

  applyColumnChanges() {
    this.columnConfigApplied.emit([...this.activeColumnsList]);
  }

  updateColumnOrder(columns: PropertyInfo[]) {
    this.draggableActiveColumnsList = [...columns];
    this.activeColumnsList = [...this.fixedActiveColumnsList, ...this.draggableActiveColumnsList];
  }

  toggleColumnVisibility(property: PropertyInfo) {
    this.activeColumnsList.find((col) => col.id === property.id).isHidden = property.isHidden;
  }

  onAddCustomPropertyClick(): void {
    this.isInlineEditInProgress.set(true);
  }

  onInlineEditCancelled(): void {
    this.isInlineEditInProgress.set(false);
  }

  getExistingCustomPropertyNames(): string[] {
    // Only check for duplicates against existing custom properties (isCustomProperty flag),
    // not against model properties (e.g. NAME, MATERIAL) from the inactive list.
    return this.activeColumnsList.filter((col) => col.propertyOrigin === PropertyOrigin.Custom).map((col) => col.name);
  }

  onInlineEditConfirmed(event: { name: string; type: number }): void {
    // Create PropertyInfo object for custom property
    const customProperty: PropertyInfo = {
      id: Guid.create().toString(),
      name: event.name,
      type: event.type as PropertyType,
      isHidden: false,
      propertyOrigin: PropertyOrigin.Custom,
      activatedDate: new Date(),
    };
    this.activeColumnsList = [...this.activeColumnsList, customProperty];
    this.categorizeActiveColumn(customProperty.id);
    this.isInlineEditInProgress.set(false);
    this.draggableActiveList?.scrollToBottom();
  }

  applyFilterSelection(event: FilterableItemSelectionEvent): void {
    const modelSelectionChanged = this.updateFilterSelections(event);
    this.applyFiltersToColumns();

    if (event.type === FilterCategoryType.Models && modelSelectionChanged) {
      this.buildPropertySetOptions();
    }
  }

  private updateFilterSelections(event: FilterableItemSelectionEvent): boolean {
    const newSelection = new Set(event.items.map((item) => item.id));

    if (event.type === FilterCategoryType.PropertySets) {
      this.currentPropertySetSelection = newSelection;
      return false;
    }

    if (event.type === FilterCategoryType.PropertyTypes) {
      this.currentPropertyTypeSelection = newSelection;
      return false;
    }

    // Check if model selection changed
    const hasChanged =
      this.currentModelSelection.size !== newSelection.size ||
      [...newSelection].some((id) => !this.currentModelSelection.has(id));

    this.currentModelSelection = newSelection;

    if (hasChanged) {
      this.currentPropertySetSelection = new Set();
      this.currentPropertyTypeSelection = new Set();
      this.propertyTypesList.forEach((propType) => (propType.selected = true));
    }

    return hasChanged;
  }

  private applyFiltersToColumns(): void {
    const quantityPropertyTypes = [PropertyType.LengthMeasure, PropertyType.AreaMeasure, PropertyType.VolumeMeasure];

    this.filteredInactiveColumnsList = this.inactiveColumnsList
      .filter((col) => {
        const matchesModel = this.currentModelSelection.size === 0 || this.currentModelSelection.has(col.modelId);
        const matchesPropertySet =
          this.currentPropertySetSelection.size === 0 ||
          (col.setName && this.currentPropertySetSelection.has(col.setName));

        let matchesPropertyType = true;

        // If only ONE of the two is selected, we filter. (If 0 or 2 are selected, show everything)
        if (this.currentPropertyTypeSelection.size === 1) {
          const isQuantity = quantityPropertyTypes.includes(col.type);
          const showOnlyQuantity = this.currentPropertyTypeSelection.has('quantityProperties');
          matchesPropertyType = showOnlyQuantity ? isQuantity : !isQuantity;
        }

        return matchesModel && matchesPropertySet && matchesPropertyType;
      })
      .map((col) => ({ ...col }));
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
