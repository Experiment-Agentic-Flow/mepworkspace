import { Component, OnInit, signal, computed, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

interface WbsTab {
  id: string;
  labelKey: string;
  active: boolean;
}

interface TabChangeEvent extends CustomEvent {
  detail: string;
}

@Component({
  selector: 'mep-cost-allocation-wbs-tabs',
  templateUrl: './cost-allocation-wbs-tabs.component.html',
  styleUrls: ['./cost-allocation-wbs-tabs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule
  ]
})
export class CostAllocationWbsTabsComponent implements OnInit {
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(HcuiEstimatesApi);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';

  tabs = signal<WbsTab[]>([]);
  activeTabId = signal<string | null>(null);

  translatedTabs = computed(() => {
    const currentTabs = this.tabs();
    return currentTabs.map(tab => ({
      ...tab,
      label: this.translocoService.translate(tab.labelKey)
    }));
  });

  constructor() {
    defineCustomElements(window);

    effect(() => {
      const activeId = this.activeTabId();
      if (activeId) {
        this.localStorageService.set(this.ACTIVE_TAB_STORAGE_KEY, activeId);
      }
    });
  }

  ngOnInit(): void {
    this.loadTabs();
  }

  private loadTabs(): void {
    const tabsList = this.getTabsFromEstimateWbs();

    tabsList.sort((a, b) => {
      const labelA = this.translocoService.translate(a.labelKey);
      const labelB = this.translocoService.translate(b.labelKey);
      return labelA.localeCompare(labelB);
    });

    const savedActiveTabId = this.localStorageService.get<string>(this.ACTIVE_TAB_STORAGE_KEY);
    const activeTabId = savedActiveTabId && tabsList.find(t => t.id === savedActiveTabId)
      ? savedActiveTabId
      : tabsList[0]?.id;

    tabsList.forEach(tab => {
      tab.active = tab.id === activeTabId;
    });

    this.tabs.set(tabsList);
    this.activeTabId.set(activeTabId);
  }

  private getTabsFromEstimateWbs(): WbsTab[] {
    const estimateWbsTrees = this.estimatesApi.estimateWbsTreeList() || [];

    return estimateWbsTrees.map((tree) => ({
      id: this.getWbsDataFieldName(tree.name),
      labelKey: this.getTranslationKey(tree.name),
      active: false
    }));
  }

  private getTranslationKey(wbsTreeName: string): string {
    return 'workBreakdownStructure.treeNames.' + wbsTreeName;
  }

  private getWbsDataFieldName(defaultTreeName: string): string {
    const fieldNameMap: Record<string, string> = {
      'Work Breakdown': 'workBreakdown1'
    };

    return fieldNameMap[defaultTreeName]
      ?? defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  onTabChange(event: TabChangeEvent): void {
    const newActiveTabId = event.detail;

    const updatedTabs = this.tabs().map(tab => ({
      ...tab,
      active: tab.id === newActiveTabId
    }));

    this.tabs.set(updatedTabs);
    this.activeTabId.set(newActiveTabId);
  }
}
