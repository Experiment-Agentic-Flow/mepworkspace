import { CommonModule } from '@angular/common';
import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { MatChip, MatChipsModule } from '@angular/material/chips';
import { LoadEntity, LoadFacade, setLoadPhase } from "@hcworkspace/electricaldomain/load/data-access";
import { Store } from "@ngrx/store";
import { Phase, SelectionOptions } from "libs/electricaldomain/common/data-access/src/lib/common.models";
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'mep-load-phase',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule,
    MatChipsModule,
    MatListModule,
  ],
  templateUrl: './load-phase.component.html',
  styleUrls: ['./load-phase.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadPhaseComponent implements OnInit {
  phase: Phase | undefined;
  phaseOptions: SelectionOptions<Phase> | undefined | null;

  constructor(private loadFacade: LoadFacade, public store: Store<LoadEntity>) {
    this.phase = Phase.Three;
    this.phaseOptions = null;
  }

  ngOnInit(): void {
    this.loadFacade.fetchedLoad$.pipe().subscribe((load => {
      if (load !== null && load != undefined) {
        this.phase = load.phase;
      }
      else {
        console.log("Phase failed to initialize");
      }
    }))

    this.loadFacade.fetchedPhaseOptions$.pipe().subscribe((options => {
      if (options !== null && options != undefined) {
        this.phaseOptions = options;
      }
      else {
        console.log("Phase options failed to initialize");
      }
    }))
  }

  onClickPhase(phase: Phase | null | undefined): void {
    if (phase! != null) {
      //console.log("Entered the \"onClickPhase\" function");
      this.phase = phase;
      //console.log("Phase value set to:", this.phase);
      //console.log("Called the \"setPhase\" action");
      this.store.dispatch(setLoadPhase({ phase: this.phase! }));
    }
    else {
      console.log("Phase value is undefined or null");
    }
  }

  selectChip(item: MatChip): void {
    item._animationsDisabled = true;
  }
}
