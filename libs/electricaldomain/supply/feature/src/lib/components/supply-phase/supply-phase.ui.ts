import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Phase, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable, of } from 'rxjs';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { PhaseComponent } from '@hcworkspace/electricaldomain/common/components/phase';

@Component({
  selector: 'mep-supply-phase-ui',
  standalone: true,
  imports: [CommonModule, PhaseComponent],
  templateUrl: './supply-phase.ui.html',
  styleUrls: ['./supply-phase.ui.scss'],
})
export class SupplyPhaseUi {

  phase$: Observable<Phase | undefined>;
  phaseOptions$: Observable<SelectionOptions<Phase> | undefined>;

  constructor(private supplyFacade: SupplyFacade) {
    this.phase$ = supplyFacade.phase$;
    this.phaseOptions$ = supplyFacade.fetchedPhaseOptions$;
  }

  onClickPhase(phase: Phase): void {
    this.supplyFacade.updatePhase(phase);
  }

}
