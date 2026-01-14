import { Component, OnInit, signal, computed, inject, effect, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

interface WbsTab {
  id: string;
  labelKey: string;
  active: boolean;
}

enum EstimateType {
  Base = 'Base',
  Pro = 'Pro',
  Current = 'Current'
}

@Component({
  selector: 'mep-cost-allocation-wbs-tabs',
  templateUrl: './cost-allocation-wbs-tabs.component.html',
  styleUrls: ['./cost-allocation-wbs-tabs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CostAllocationWbsTabsComponent implements OnInit {
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(HcuiEstimatesApi);
  private readonly destroyRef = inject(DestroyRef);

  tabs = signal<WbsTab[]>([]);
  activeTabId = signal<string | null>(null);

  // Computed signal that translates tabs in real-time
  translatedTabs = computed(() => {
    const currentTabs = this.tabs();
    return currentTabs.map(tab => ({
      ...tab,
      label: this.translocoService.translate(tab.labelKey, {}, 'closeoutFeature')
    }));
  });

  constructor() {
    // Effect to persist active tab when it changes
    effect(() => {
      const activeId = this.activeTabId();
      if (activeId) {
        localStorage.setItem('cost-allocation-active-tab', activeId);
      }
    });
  }

  ngOnInit(): void {
    this.loadTabs();
  }

  private loadTabs(): void {
    // TODO: Replace with actual API call to determine estimate type
    // For now, we'll simulate with Current estimate type (5 tabs)
    const estimateType = this.determineEstimateType();
    const tabsList = this.getTabsForEstimateType(estimateType);

    // Sort tabs alphabetically by ID (will be translated in template)
    tabsList.sort((a, b) => a.id.localeCompare(b.id));

    // Restore active tab from localStorage or use first tab
    const savedActiveTabId = localStorage.getItem('cost-allocation-active-tab');
    const activeTabId = savedActiveTabId && tabsList.find(t => t.id === savedActiveTabId)
      ? savedActiveTabId
      : tabsList[0]?.id;

    tabsList.forEach(tab => {
      tab.active = tab.id === activeTabId;
    });

    this.tabs.set(tabsList);
    this.activeTabId.set(activeTabId);
  }

  private determineEstimateType(): EstimateType {
    // TODO: Replace with actual estimate data from API
    // This should check:
    // - Old Base estimate created before May 2024 -> EstimateType.Base
    // - Pro estimate created before Nov 2025 -> EstimateType.Pro
    // - Estimates created now -> EstimateType.Current

    // For now, returning Current type (5 tabs)
    return EstimateType.Current;
  }

  private getTabsForEstimateType(estimateType: EstimateType): WbsTab[] {
    const translationKey = 'costAllocationGrid.tabs';

    switch (estimateType) {
      case EstimateType.Base:
        // Old Base estimate: only "Work Breakdown" tab
        return [
          {
            id: 'workBreakdown',
            labelKey: `${translationKey}.workBreakdown`,
            active: false
          }
        ];

      case EstimateType.Pro:
        // Pro estimate: Area, Phase, System
        return [
          { id: 'area', labelKey: `${translationKey}.area`, active: false },
          { id: 'phase', labelKey: `${translationKey}.phase`, active: false },
          { id: 'system', labelKey: `${translationKey}.system`, active: false }
        ];

      case EstimateType.Current:
      default:
        // Current estimates: Area, Phase, System, WBS 1, WBS 2
        return [
          { id: 'area', labelKey: `${translationKey}.area`, active: false },
          { id: 'phase', labelKey: `${translationKey}.phase`, active: false },
          { id: 'system', labelKey: `${translationKey}.system`, active: false },
          { id: 'wbs1', labelKey: `${translationKey}.wbs1`, active: false },
          { id: 'wbs2', labelKey: `${translationKey}.wbs2`, active: false }
        ];
    }
  }

  onTabChange(event: Event): void {
    const customEvent = event as CustomEvent;
    const newActiveTabId = customEvent.detail;

    // Update tabs
    const updatedTabs = this.tabs().map(tab => ({
      ...tab,
      active: tab.id === newActiveTabId
    }));

    this.tabs.set(updatedTabs);
    this.activeTabId.set(newActiveTabId);
  }
}
