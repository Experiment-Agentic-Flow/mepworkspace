import { Component, signal, computed, inject, ChangeDetectionStrategy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
  ModusWcChipComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  RoutingRule,
  RoutingConditionType,
  ShopStructureService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { extractModusValue } from '@hcworkspace/fabui-design/shared/util';
import { SettingsShopSetupNavigationService } from './settings-shop-setup-navigation.service';

@Component({
  selector: 'fabui-settings-routing-rules',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    ModusWcChipComponent,
    ModusWcSelectComponent,
    ModusWcSwitchComponent,
  ],
  templateUrl: './settings-routing-rules.component.html',
  styleUrls: ['./settings-routing-rules.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsRoutingRulesComponent {
  private shopStructure = inject(ShopStructureService);
  private shopSetupNav = inject(SettingsShopSetupNavigationService);

  readonly routingRules = this.shopStructure.routingRules;
  readonly canOpenShopStructure = computed(() => this.shopSetupNav.canNavigateTo('shop-structure'));

  readonly conditionTypeOptions = [
    { label: 'Material equals', value: 'material' },
    { label: 'Tag contains', value: 'tag' },
  ];

  readonly workAreaOptions = computed(() =>
    this.shopStructure.allWorkAreas().map((wa) => ({ label: wa.name, value: wa.slug }))
  );

  editingRuleId = signal<string | null>(null);

  onAddRoutingRule(): void {
    const workAreas = this.shopStructure.allWorkAreas();
    const rule: RoutingRule = {
      id: this.shopStructure.generateRuleId(),
      conditionType: 'material',
      conditionValue: '',
      targetWorkAreaSlug: workAreas[0]?.slug ?? '',
      enabled: true,
      sortOrder: this.routingRules().length + 1,
    };
    this.shopStructure.addRoutingRule(rule);
    this.editingRuleId.set(rule.id);
  }

  onToggleRuleEnabled(rule: RoutingRule): void {
    this.shopStructure.updateRoutingRule(rule.id, { enabled: !rule.enabled });
  }

  onRuleConditionTypeChange(ruleId: string, event: Event): void {
    const value = (event as CustomEvent).detail as string;
    if (value) {
      this.shopStructure.updateRoutingRule(ruleId, { conditionType: value as RoutingConditionType });
    }
  }

  onRuleConditionValueChange(ruleId: string, event: CustomEvent<string> | Event): void {
    this.shopStructure.updateRoutingRule(ruleId, { conditionValue: extractModusValue(event) });
  }

  onRuleTargetChange(ruleId: string, event: Event): void {
    const value = (event as CustomEvent).detail as string;
    if (value) {
      this.shopStructure.updateRoutingRule(ruleId, { targetWorkAreaSlug: value });
    }
  }

  onDeleteRoutingRule(ruleId: string): void {
    this.shopStructure.deleteRoutingRule(ruleId);
  }

  onEditRule(ruleId: string): void {
    this.editingRuleId.set(this.editingRuleId() === ruleId ? null : ruleId);
  }

  getWorkAreaNameForSlug(slug: string): string {
    return this.shopStructure.getWorkAreaBySlug(slug)?.name ?? slug;
  }

  getWorkAreaIdForSlug(slug: string): string | undefined {
    return this.shopStructure.getWorkAreaBySlug(slug)?.id;
  }

  openPerAreaRoutingInShopStructure(workAreaId?: string): void {
    const resolvedId = workAreaId ?? this.shopStructure.allWorkAreas()[0]?.id;
    this.shopSetupNav.navigate({
      section: 'shop-structure',
      workAreaId: resolvedId,
      panelTab: resolvedId ? 'routing' : undefined,
    });
  }

  openWorkAreaRoutingRule(targetWorkAreaSlug: string): void {
    const workAreaId = this.getWorkAreaIdForSlug(targetWorkAreaSlug);
    if (!workAreaId) {
      return;
    }
    this.openPerAreaRoutingInShopStructure(workAreaId);
  }
}
