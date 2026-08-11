import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { CableFacade, ComplianceRule, ComplianceRuleOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

defineCustomElements();

@Component({
  selector: 'mep-cable-compliance-rule-ui',
  imports: [CommonModule, MatChipsModule, MatIconModule, TranslocoDirective],
  templateUrl: './cable-compliance-rule.ui.html',
  styleUrls: ['./cable-compliance-rule.ui.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableComplianceRuleUi {
  complianceRules$: Observable<ComplianceRule | undefined>;
  complianceRulesOptions$: Observable<ComplianceRuleOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private cableFacade: CableFacade,
    private tlService: TranslocoService
  ) {
    this.complianceRulesOptions$ = cableFacade.fetchedComplianceRulesOptions$;
    this.complianceRules$ = cableFacade.complianceRules$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  isCompliant(cmpRule: ComplianceRule, opts: ComplianceRuleOptions): boolean {
    if (this.isConcealedInWall(opts)) {
      if (this.compliesTo5226202Or5226203(cmpRule) && this.circuitHasRcdFor30mA()) {
        return true;
      }

      if (this.compliesTo5226204(cmpRule)) {
        return true;
      }
    }

    if (this.isConcealedInCeiling(opts) && this.compliesTo5226201Or5226204(cmpRule)) {
      return true;
    }

    return false;
  }

  getComplianceDesc(cmpRule: ComplianceRule, opts: ComplianceRuleOptions): string {
    return this.isCompliant(cmpRule, opts)
      ? this.tlService.translate('cable.details.compliant')
      : this.tlService.translate('cable.details.nonCompliant');
  }

  isConcealedInWall(opts: ComplianceRuleOptions): boolean {
    return (
      opts.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203.available &&
      opts.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204.available
    );
  }

  isConcealedInCeiling(opts: ComplianceRuleOptions): boolean {
    return opts.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204.available;
  }

  compliesTo5226202Or5226203(cmpRule: ComplianceRule): boolean {
    return cmpRule.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203;
  }

  // True if circuit has RCD for 30mA.
  circuitHasRcdFor30mA(): boolean {
    // TODO electricaldomain cable
    // TODO electricaldomain cable: provide logic to determine if 30mA RCD is present.
    // TODO electricaldomain cable
    return true;
  }

  compliesTo5226204(cmpRule: ComplianceRule): boolean {
    return cmpRule.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204;
  }

  compliesTo5226201Or5226204(cmpRule: ComplianceRule): boolean {
    return cmpRule.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204;
  }

  onCheckBox201_204(isChecked: boolean, cmpRule: ComplianceRule, opts: ComplianceRuleOptions): void {
    cmpRule.concealedInCeilingsOrFloorsComplianceRule.compliesTo5226201Or5226204 = isChecked;
    this.cableFacade.updateComplies201204(isChecked);
  }

  onCheckBox202_203(isChecked: boolean, cmpRule: ComplianceRule, opts: ComplianceRuleOptions): void {
    cmpRule.concealedInWallsOrPartitionsComplianceRule.compliesTo5226202Or5226203 = isChecked;
    this.cableFacade.updateComplies202203(isChecked);
  }

  onCheckBox204(isChecked: boolean, cmpRule: ComplianceRule, opts: ComplianceRuleOptions): void {
    cmpRule.concealedInWallsOrPartitionsComplianceRule.compliesTo5226204 = isChecked;
    this.cableFacade.updateComplies204(isChecked);
  }
}
