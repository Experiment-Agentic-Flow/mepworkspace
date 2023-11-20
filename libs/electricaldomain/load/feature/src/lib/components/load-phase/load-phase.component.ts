import { CommonModule } from '@angular/common';
import { Component, OnInit } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { LoadEntity, LoadFacade, setPhase } from "@hcworkspace/electricaldomain/load/data-access";
import { Store } from "@ngrx/store";
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Phase, SelectionOption, SelectionOptions } from "libs/electricaldomain/common/data-access/src/lib/common.models";

@Component({
  selector: 'mep-load-phase',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule],
  templateUrl: './load-phase.component.html',
  styleUrls: ['./load-phase.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadPhaseComponent implements OnInit {
  phase: Phase | undefined;
  phaseOptions: SelectionOptions<Phase> | undefined;

  constructor(private loadFacade: LoadFacade, public store: Store<LoadEntity>) {

  }

  ngOnInit(): void {
    this.loadFacade.fetchedLoad$.pipe().subscribe((load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-phase', 'background: black; color: LightGreen');
      if (load !== null && load != undefined) {
        this.phase = load.phase;
      }
    }))

    this.loadFacade.fetchedPhaseOptions$.pipe().subscribe((options => {
      //console.log('%cIn fetchedPhaseOptions$.pipe() in mep-load-phase', 'background: black; color: LightGreen');
      if (options !== null && options != undefined) {
        this.phaseOptions = options;
      }
    }))
  }

  // The Phase Select Title, acts as a Tooltip.
  phaseSelectTitle(): string {
    var selectedPhaseOption = this.getSelectedPhaseOption();
    return selectedPhaseOption !== undefined ? selectedPhaseOption!.displayValue! : "";
  }

  getSelectedPhaseOption(): SelectionOption<Phase> | undefined {
    return this.phaseOptions!.availableOptions.find(option => option.value === this.phase);
  }

  onUpdatePhase(): void {
    //console.log("Entered the \"onUpdatePhase\" function");  
    this.store.dispatch(setPhase({ phase: this.phase! }));
  }

  getOptions(isAvailable: boolean): SelectionOption<Phase>[] | undefined {
    return this.phaseOptions?.availableOptions.filter(p => p.available === isAvailable);
  }
}
