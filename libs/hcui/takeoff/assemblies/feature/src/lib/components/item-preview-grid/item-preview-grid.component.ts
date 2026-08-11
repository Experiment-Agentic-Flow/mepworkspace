import { Component, OnInit, computed, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
  createCustomLoad,
  createCustomSave,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ItemPreviewGridConfig } from './configuration/item-preview-grid.config';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SpecializedPreviewAssemblyItem,
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
  SpecializedTakeoffStages,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { featureScopeName } from '../../transloco.scope';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

const specializedPreviewGridSettingsKey = 'specializedPreviewGrid';

@Component({
  selector: 'mep-item-preview-grid',
  templateUrl: './item-preview-grid.component.html',
  styleUrls: ['./item-preview-grid.component.scss'],
  providers: [ItemPreviewGridConfig],
  imports: [CommonModule, SharedUserInterfaceMepGridModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class ItemPreviewGridComponent implements OnInit {
  private readonly rowSelectorDataField = 'rowSelector';

  private readonly ASSEMBLY_CATEGORY_TO_STAGE: Partial<Record<AssemblyCategory, SpecializedTakeoffStages>> = {
    [AssemblyCategory.SpecializedBase]: SpecializedTakeoffStages.BaseAssembly,
    [AssemblyCategory.SpecializedAccessories]: SpecializedTakeoffStages.Accessories,
    [AssemblyCategory.SpecializedWiring]: SpecializedTakeoffStages.Wiring,
  };

  gridOptions!: MEPGridOptions;

  dataSource = computed(() => {
    const items = this.assemblyFacade.previewAssemblyItems();
    // Keep Base group header stable: use the original takeoff description (left panel source),
    // not the live editable description from the input field.
    const baseLabel = this.coreTakeoffApi.activeTakeoff()?.description || '';
    const accessoriesLabel = this.translocoService.translate(
      `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`
    );
    const wiringLabel = this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.wiringTitle`);

    return items.map((item) => {
      let groupHeaderLabel = '';
      switch (item.assemblyCategory) {
        case AssemblyCategory.SpecializedBase:
          groupHeaderLabel = baseLabel;
          break;
        case AssemblyCategory.SpecializedAccessories:
          groupHeaderLabel = accessoriesLabel;
          break;
        case AssemblyCategory.SpecializedWiring:
          groupHeaderLabel = wiringLabel;
          break;
        default:
          groupHeaderLabel = item.itemDescription ?? '';
          break;
      }

      const categoryColor =
        PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[item.assemblyCategory as AssemblyCategory] || 'transparent';
      const stage = this.ASSEMBLY_CATEGORY_TO_STAGE[item.assemblyCategory as AssemblyCategory];
      const stepOrder = stage !== undefined ? stage : Number.MAX_SAFE_INTEGER;

      return {
        ...item,
        groupHeaderLabel,
        categoryColor,
        stepOrder,
      };
    });
  });

  constructor(
    private gridConfig: ItemPreviewGridConfig,
    private translocoService: TranslocoService,
    private assemblyFacade: AssemblyFacade,
    private coreTakeoffApi: CoreTakeoffApi,
    private readonly userSettingsApi: UserSettingsApi
  ) {}

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions();

    this.setupGridOptions();
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.noDataText = this.translocoService.translate('assembliesTakeoffFeature.assemblyItems.noItems');
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.grouping = { autoExpandAll: true, allowCollapsing: false };
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.showColumnHeaderTooltips = true;
    this.gridOptions.allowColumnReordering = true;
    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: createCustomSave({
        userSettingsApi: this.userSettingsApi,
        storageKey: specializedPreviewGridSettingsKey,
        stateParts: ['columns'],
      }),
      customLoad: createCustomLoad({
        userSettingsApi: this.userSettingsApi,
        storageKey: specializedPreviewGridSettingsKey,
      }),
    };
    // DevExtreme natively sorts string groups alphabetically.
    // To enforce our custom order (Base -> Accessories -> Wiring), we first calculate
    // a hidden numeric aggregate ('stepOrder') for each group.
    this.gridOptions.summary = {
      groupItems: [
        {
          column: 'stepOrder',
          summaryType: 'min',
          name: 'stepOrderMin',
        },
      ],
    };

    // Apply the hidden numeric aggregate to sort the 'groupHeaderLabel' groups.
    this.gridOptions.sortByGroupSummaryInfo = [
      {
        summaryItem: 'stepOrderMin',
        groupColumn: 'groupHeaderLabel',
        sortOrder: 'asc',
      },
    ];

    // We use an intersection type (&) here because categoryColor is added dynamically
    // to the row inside the computed dataSource, so it doesn't exist on the base model.
    this.gridOptions.onCellPrepared = (
      event: CellPreparedEvent<SpecializedPreviewAssemblyItem & { categoryColor: string }, any>
    ) => {
      if (!event.cellElement) {
        return;
      }

      // Reset so recycled virtualized cells do not keep stale ribbon color.
      event.cellElement.style.removeProperty('--category-color');

      if (event.rowType !== 'data') {
        return;
      }

      const color = event.data?.categoryColor;
      const cellElement = event.cellElement;
      const isRibbonTargetColumn = this.isRibbonTargetColumn(event);

      if (color && isRibbonTargetColumn) {
        cellElement.style.setProperty('--category-color', color);
      }
    };

    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.toolbarOptions.columnPickerLocation = 'right';
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultAddToolbarItem,
      },
    ];
  }

  private isRibbonTargetColumn(
    event: CellPreparedEvent<SpecializedPreviewAssemblyItem & { categoryColor: string }, any>
  ): boolean {
    const visibleColumns = (event.component?.getVisibleColumns?.() ?? (event as any).columns ?? []) as any[];

    const rowSelectorIndex = visibleColumns.findIndex(
      (column: any) => column?.dataField === this.rowSelectorDataField || column?.type === 'selection'
    );

    const targetDataColumn = (rowSelectorIndex >= 0 ? visibleColumns.slice(rowSelectorIndex + 1) : visibleColumns).find(
      (column: any) => Boolean(column?.dataField) && column.dataField !== this.rowSelectorDataField
    );

    return targetDataColumn?.dataField === event.column?.dataField;
  }
}
