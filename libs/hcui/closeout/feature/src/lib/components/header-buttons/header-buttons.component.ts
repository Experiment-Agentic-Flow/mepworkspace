import {
  Component,
  computed,
  EventEmitter,
  inject,
  Input,
  Output,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../closeout-flags';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'mep-header-buttons',
  templateUrl: './header-buttons.component.html',
  styleUrls: ['./header-buttons.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoModule],
})
export class HeaderButtonsComponent {
  private readonly router = inject(Router);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  @Input() buttonText?: string;
  @Input() buttonId = 'addButton';
  @Input() disabled = false;
  @Input() dataProductId?: string;
  @Output() buttonClick = new EventEmitter<void>();

  readonly costAllocationEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_CostAllocation
  );
  @Input() costAllocationFilter?: Record<string, unknown>;

  readonly costAllocationTooltip = computed(() => {
    const category = this.costAllocationFilter['filterByCostCategory'];

    const tooltipMap: Record<string, string> = {
      Prelims: 'closeoutFeature.allocatePrelimsTooltip',
      Overhead: 'closeoutFeature.allocateOverheadTooltip',
      IndirectLabor: 'closeoutFeature.allocateIndirectLaborTooltip',
      Subcontractor: 'closeoutFeature.allocateSubContractorsTooltip',
    };

    return tooltipMap[category as string] || null;
  });

  onClick(): void {
    if (!this.disabled) {
      this.buttonClick.emit();
    }
  }

  onCostAllocationClick(): void {
    this.router.navigate(['/estimate-closeout/cost-allocation'], { state: this.costAllocationFilter });
  }
}
