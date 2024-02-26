import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { Phase, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { PhaseComponent } from '@hcworkspace/electricaldomain/common/components/phase';

@Component({
  selector: 'mep-db-phase',
  standalone: true,
  imports: [CommonModule, PhaseComponent],
  templateUrl: './distributionboard-phase.component.html',
  styleUrls: ['./distributionboard-phase.component.scss'],
})
export class DistributionboardPhaseComponent {

  phase$: Observable<Phase | undefined>;
  phaseOptions$: Observable<SelectionOptions<Phase> | undefined>;

  constructor(private dBFacade: DistributionBoardFacade) {
    this.phase$ = dBFacade.phase$;
    this.phaseOptions$ = dBFacade.phaseOptions$;
  }

  onClickPhase(phase: Phase): void {
    this.dBFacade.updatePhase(phase);
  }

}
