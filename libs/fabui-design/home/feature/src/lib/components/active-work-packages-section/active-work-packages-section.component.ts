import { Component, ChangeDetectionStrategy, input, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ModusWcIcon, ModusWcButton, ModusWcTooltip } from '@hcworkspace/fabui-design/ui-components';
import { isPastDue } from '@hcworkspace/fabui-design/shared/util';
import { STATUS_CONFIG, canOpenWorkPackageFocusView } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  findRuntimeModelKeyForWorkPackageId,
  findSeedForWorkPackageId,
} from '@hcworkspace/fabui-design/shared/data-access';
import { DashboardWorkPackage } from '@hcworkspace/fabui-design/home/data-access';

@Component({
  selector: 'fabui-active-work-packages-section',
  standalone: true,
  imports: [CommonModule, ModusWcIcon, ModusWcButton, ModusWcTooltip],
  templateUrl: './active-work-packages-section.component.html',
  styleUrls: ['./active-work-packages-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveWorkPackagesSectionComponent {
  workPackages = input.required<DashboardWorkPackage[]>();
  readonly workPackageActivate = output<DashboardWorkPackage>();

  readonly statusConfig = STATUS_CONFIG;

  private router = inject(Router);

  navigateToWorkPackages(): void {
    this.router.navigate(['/work-packages']);
  }

  onActivateWorkPackage(wp: DashboardWorkPackage): void {
    if (!this.canOpenFocusView(wp)) {
      return;
    }
    this.workPackageActivate.emit(wp);
  }

  canOpenFocusView(wp: DashboardWorkPackage): boolean {
    return canOpenWorkPackageFocusView(
      wp,
      findRuntimeModelKeyForWorkPackageId(wp.id),
      findSeedForWorkPackageId(wp.id) != null
    );
  }

  isOverdue(wp: DashboardWorkPackage): boolean {
    return isPastDue(wp.needByDate) && wp.status !== 'Completed';
  }
}
