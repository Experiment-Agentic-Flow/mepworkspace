import { Injectable, inject, signal } from '@angular/core';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export type ShopSetupSection = 'shop-structure' | 'routing-rules' | 'workflows';
export type WorkAreaPanelTab = 'workflow' | 'routing';

export interface ShopSetupNavRequest {
  section: ShopSetupSection;
  workAreaId?: string;
  panelTab?: WorkAreaPanelTab;
  scrollToCheckpointPool?: boolean;
}

const SECTION_FLAG: Record<ShopSetupSection, 'settingsShopStructure' | 'settingsRoutingRules' | 'settingsWorkflows'> = {
  'shop-structure': 'settingsShopStructure',
  'routing-rules': 'settingsRoutingRules',
  workflows: 'settingsWorkflows',
};

const SECTION_LABEL: Record<ShopSetupSection, string> = {
  'shop-structure': 'Shop Structure',
  'routing-rules': 'Routing Rules',
  workflows: 'Workflows',
};

@Injectable({ providedIn: 'root' })
export class SettingsShopSetupNavigationService {
  private readonly featureVisibility = inject(FeatureVisibilityService);
  private readonly toastService = inject(MepToastService);

  private readonly pendingRequest = signal<ShopSetupNavRequest | null>(null);

  readonly pending = this.pendingRequest.asReadonly();

  canNavigateTo(section: ShopSetupSection): boolean {
    if (!this.featureVisibility.isVisible('settingsShopSetup')()) {
      return false;
    }
    return this.featureVisibility.isVisible(SECTION_FLAG[section])();
  }

  navigate(request: ShopSetupNavRequest): boolean {
    if (!this.canNavigateTo(request.section)) {
      this.toastService.info(
        `${SECTION_LABEL[request.section]} is hidden in the current visibility profile`
      );
      return false;
    }
    this.pendingRequest.set(request);
    return true;
  }

  consumeForSection(section: ShopSetupSection): ShopSetupNavRequest | null {
    const request = this.pendingRequest();
    if (!request || request.section !== section) {
      return null;
    }
    this.pendingRequest.set(null);
    return request;
  }
}
