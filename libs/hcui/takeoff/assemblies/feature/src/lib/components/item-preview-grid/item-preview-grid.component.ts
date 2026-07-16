import { Component, OnInit, computed, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ItemPreviewGridConfig } from './configuration/item-preview-grid.config';
import { defaultAddToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SpecializedPreviewAssemblyItem,
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
  PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY,
  PREVIEW_SPECIALIZED_ASSEMBLY_UNKNOWN_STEP_ORDER,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-item-preview-grid',
  templateUrl: './item-preview-grid.component.html',
  styleUrls: ['./item-preview-grid.component.scss'],
  providers: [ItemPreviewGridConfig],
  imports: [CommonModule, SharedUserInterfaceMepGridModule, TranslocoModule],
  standalone: true,
})
export class ItemPreviewGridComponent implements OnInit {
  gridOptions!: MEPGridOptions;
  private rawDataSource: Signal<SpecializedPreviewAssemblyItem[]> = this.assemblyFacade.previewAssemblyItems;

  dataSource = computed(() => {
    const items = this.rawDataSource();
    const baseLabel = this.assemblyFacade.specializedAssemblyDescription();
    const accessoriesLabel = this.translocoService.translate(
      `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`
    );
    const wiringLabel = this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.wiringTitle`);

    return items.map((item) => {
      let stepLabel = '';
      switch (item.assemblyCategory) {
        case AssemblyCategory.SpecializedBase:
          stepLabel = baseLabel;
          break;
        case AssemblyCategory.SpecializedAccessories:
          stepLabel = accessoriesLabel;
          break;
        case AssemblyCategory.SpecializedWiring:
          stepLabel = wiringLabel;
          break;
        default:
          stepLabel = item.itemDescription ?? '';
          break;
      }

      const categoryColor =
        PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[item.assemblyCategory as AssemblyCategory] || 'transparent';
      const stepOrder =
        PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY[item.assemblyCategory as AssemblyCategory] ??
        PREVIEW_SPECIALIZED_ASSEMBLY_UNKNOWN_STEP_ORDER;

      return {
        ...item,
        stepLabel,
        categoryColor,
        stepOrder,
      };
    });
  });

  constructor(
    private gridConfig: ItemPreviewGridConfig,
    private translocoService: TranslocoService,
    private assemblyFacade: AssemblyFacade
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
    this.gridOptions.allowColumnReordering = false;
    // Compute a numeric order marker per group using stepOrder.
    // Since all rows in a group share the same stepOrder, min(stepOrder)
    // is a stable key we can use for deterministic group sorting.
    this.gridOptions.summary = {
      groupItems: [
        {
          column: 'stepOrder',
          summaryType: 'min',
          name: 'stepOrderMin',
        },
      ],
    };
    // Keep grouping by stepLabel (so headers show text), but sort those groups
    // by the numeric summary key above to enforce Base -> Accessories -> Wiring.
    this.gridOptions.sortByGroupSummaryInfo = [
      {
        summaryItem: 'stepOrderMin',
        groupColumn: 'stepLabel',
        sortOrder: 'asc',
      },
    ];
    this.gridOptions.onCellPrepared = (event: any) => {
      if (event?.rowType !== 'data' || event?.column?.dataField !== 'itemDescription') {
        return;
      }

      const cellElement = event.cellElement as HTMLElement;
      const color = event.data?.categoryColor;

      if (color) {
        cellElement.style.setProperty('--category-color', color);
      }
    };

    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'assemblyItemsGridToolbar', class: 'mep-toolbar-compact' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultAddToolbarItem,
      },
    ];
  }
}
