import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { isNumberValid, numberValidationErrorInEnglish } from "../../../../../../common/data-access/src/lib/common.functions";
import { NumberOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { setIsSpacedMoreThanTwo, setNoInParallel } from "../../../../../data-access/src/lib/+state/cable.actions";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { CableEntity, ParallelCablesSettings, ParallelCablesSettingsOptions } from "../../../../../data-access/src/lib/+state/cable.models";

@Component({
  selector: 'mep-cable-parallel-cables',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
  ],
  templateUrl: './cable-parallel-cables.component.html',
  styleUrls: ['./cable-parallel-cables.component.scss'],
})
export class CableParallelCablesComponent implements OnInit {
  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.isValidNoInParallel = true;
    
    this.initialize();
  }

  parallelCablesSettings: ParallelCablesSettings | undefined;
  parallelCablesSettingsOptions: ParallelCablesSettingsOptions | undefined;

  @Output() isValid = new EventEmitter();

  isValidNoInParallel: boolean;

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-cable-parallel-cables');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-parallel-cables', 'background: black; color: LightGreen');

      if (cable !== null && cable !== undefined) {
        this.parallelCablesSettings = cable.parallelCablesSettings;
      }
    }));

    this.cableFacade.fetchedParallelCablesSettingsOptions$.pipe().subscribe(parallelCablesSettingsOpts => {
      //console.log('%cIn fetchedParallelCablesSettingsOptions$.pipe() in mep-cable-parallel-cables', 'background: black; color: LightGreen');

      this.parallelCablesSettingsOptions = parallelCablesSettingsOpts;
    });
  }

  showParallelCables(): boolean {
    return this.parallelCablesSettingsOptions !== undefined &&
      this.parallelCablesSettingsOptions.noInParallel !== undefined && this.parallelCablesSettingsOptions.noInParallel.available &&
      this.parallelCablesSettingsOptions.isSpacedMoreThanTwo !== undefined;
  }

  showIsSpacedMoreThanTwo(): boolean {
    return this.parallelCablesSettingsOptions!.isSpacedMoreThanTwo.available;
  }

  onUpdateNoInParallel(): void {
    console.log("Entered the \"onUpdateNoInParallel\" function");

    this.isValidNoInParallel = isNumberValid(this.parallelCablesSettings!.noInParallel, this.parallelCablesSettingsOptions!.noInParallel);

    if (this.isValidNoInParallel) {
      console.log("Called the \"setNoInParallel\" action");
      this.store.dispatch(setNoInParallel({ noInParallel: this.parallelCablesSettings!.noInParallel }));
    }

    // Update the isValidPhaseFaultLevels output
    this.isValid.emit(this.isValidNoInParallel);
  }

  onUpdateIsSpacedMoreThanTwo(): void {
    console.log("Entered the \"onUpdateIsSpacedMoreThanTwo\" function");

    //console.log("Called the \"setIsSpacedMoreThanTwo\" action");
    this.store.dispatch(setIsSpacedMoreThanTwo({ isSpacedMoreThanTwo: this.parallelCablesSettings!.isSpacedMoreThanTwo }));
  }

  numberValidationErrorInEnglish(propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string {
    return numberValidationErrorInEnglish(propertyName, includePropertyMeasurementUnit, propertyMeasurementUnit, numberOptions);
  }

  //
  // Strings
  //

  getStringParallelCablesThisCircuit(): string {
    // en string
    return "Parallel Cables\n(this circuit)"

    // nl string
    //return "Parallelle kabels\n(deze stroomkring)"
  }

  getStringCablesInParallelConductorsPerPhase(): string {
    // en string
    return "Cables in parallel\n(Conductors per phase)"
    
    // nl string
    //return "Kabels in parallel\n(geleiders per fase)"
  }

  getStringSpacedMoreThanTwoCableDiameterGroupingNotApplied(): string {
    // en string
    return "Spaced more than two cable diameter\n(grouping not applied)"
    
    // nl string
    //return "Met tussenruimtes van meer dan twee kabeldiameters\n(groepering niet toegepast)"
  }

  getStringNumberOfCablesInParallel(): string {
    // en string
    return "Number of cables in parallel";

    // nl string
    //return "<DUTCH> Number of cables in parallel";
  }
}