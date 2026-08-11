import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelectionOptions, SpecificPhase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SpecificPhaseComponent } from 'specific-phase';

@Component({
  selector: 'mep-supply-specific-phase',
  imports: [CommonModule, FormsModule, SpecificPhaseComponent],
  templateUrl: './supply-specific-phase.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './supply-specific-phase.component.scss',
})
export class SupplySpecificPhaseComponent {
  specificPhase$: Observable<SpecificPhase | undefined>;
  specificPhaseOptions$: Observable<SelectionOptions<SpecificPhase> | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private supplyFacade: SupplyFacade) {
    this.specificPhase$ = supplyFacade.specificPhase$;
    this.specificPhaseOptions$ = supplyFacade.specificPhaseOptions$;
    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }

  onClickSpecificPhase(specificPhase: SpecificPhase): void {
    this.supplyFacade.updateSpecificPhase(specificPhase);
  }
}
