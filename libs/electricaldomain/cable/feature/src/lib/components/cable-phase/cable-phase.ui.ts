import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Phase, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { PhaseComponent } from '@hcworkspace/electricaldomain/common/components/phase';

@Component({
  selector: 'mep-cable-phase-ui',
  standalone: true,
  imports: [CommonModule, PhaseComponent],
  templateUrl: './cable-phase.ui.html',
})
export class CablePhaseUi implements OnInit {
  phase$: Observable<Phase | undefined>;
  phaseOptions$: Observable<SelectionOptions<Phase> | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.phase$ = cableFacade.phase$
    this.phaseOptions$ = cableFacade.fetchedPhaseOptions$;
  }

  ngOnInit(): void {  }

  onClickPhase(phase: Phase): void {
    this.cableFacade.updatePhase(phase);
  }
}