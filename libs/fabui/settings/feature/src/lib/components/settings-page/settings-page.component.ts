import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { ShopStructureComponent } from '../shop-structure/shop-structure.component';

type SettingsTabId = 'shopStructure';
type SettingsTabGroupId = 'shopSetup';

interface SettingsTab {
  id: SettingsTabId;
  groupId: SettingsTabGroupId;
  labelKey: string;
}

@Component({
  selector: 'fabui-settings-page',
  imports: [CommonModule, TranslocoModule, ShopStructureComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPageComponent {
  readonly tabs: SettingsTab[] = [
    { id: 'shopStructure', groupId: 'shopSetup', labelKey: 'settings.shopStructure.title' },
  ];

  readonly groups: { id: SettingsTabGroupId; labelKey: string; icon: string }[] = [
    { id: 'shopSetup', labelKey: 'settings.shopSetup.groupTitle', icon: 'settings' },
  ];

  readonly activeTab = signal<SettingsTabId>('shopStructure');

  selectTab(tabId: SettingsTabId): void {
    this.activeTab.set(tabId);
  }

  tabsFor(groupId: SettingsTabGroupId): SettingsTab[] {
    return this.tabs.filter((tab) => tab.groupId === groupId);
  }
}
