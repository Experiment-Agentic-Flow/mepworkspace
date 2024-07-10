import { CommonModule } from '@angular/common';
import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { LoadFacade } from "@hcworkspace/electricaldomain/load/data-access";
import { Phase, SelectionOptions } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { PhaseComponent } from '@hcworkspace/electricaldomain/common/components/phase';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-load-phase',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, PhaseComponent ],
  templateUrl: './load-phase.component.html',
})
export class LoadPhaseComponent implements OnInit {
  phase$: Observable<Phase | undefined>;
  phaseOptions$: Observable<SelectionOptions<Phase> | undefined>;

  constructor(private loadFacade: LoadFacade) {
    this.phase$ = loadFacade.phase$
    this.phaseOptions$ = loadFacade.fetchedPhaseOptions$;
  }

  ngOnInit(): void {  }

  onClickPhase(phase: Phase): void {
    this.loadFacade.updatePhase(phase);
  }

}