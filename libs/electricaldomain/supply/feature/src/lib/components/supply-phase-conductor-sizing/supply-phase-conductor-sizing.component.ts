import { Component, OnInit, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { SelectionOptions, PhaseConductorSizingMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, SupplyFacade, setPhaseConductorSizingMode } from '@hcworkspace/electricaldomain/supply/data-access';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-supply-phase-conductor-sizing',
  templateUrl: './supply-phase-conductor-sizing.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, TranslocoDirective],
  styleUrls: ['./supply-phase-conductor-sizing.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class SupplyPhaseConductorSizingComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isValidPhaseConductorSizingMode = true;
    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }

  phaseConductorSizingMode: PhaseConductorSizingMode | undefined

  phaseConductorSizingModeOptions: SelectionOptions<PhaseConductorSizingMode> | undefined;

  isValidPhaseConductorSizingMode : boolean;

  isInputEnabledSignal: Signal<boolean>;

  ngOnInit(): void {

    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {
        this.phaseConductorSizingMode = supply?.phaseConductorSizingMode ?? PhaseConductorSizingMode.CurrentCapacity
      });

      this.supplyFacade.fetchedPhaseConductorSizingModeOptions$.pipe().subscribe(opts => this.phaseConductorSizingModeOptions = opts);

    this.isValidPhaseConductorSizingMode = this.isPhaseCondSizePresentInOptions();

  }

  isPhaseCondSizePresentInOptions(): boolean {
    return this.phaseConductorSizingModeOptions?.availableOptions.some(phaseConductorSizingModeOption => phaseConductorSizingModeOption.value === this.phaseConductorSizingMode)!;
  }

  onUpdatePhaseConductorSizingMode(value: PhaseConductorSizingMode ): void {
    console.log("Entered the onUpdatePhaseConductorSizingMode");

    this.phaseConductorSizingMode = value;

    console.log("Called the \"setPhaseConductorSizingMode\" action");
    this.store.dispatch(setPhaseConductorSizingMode({phaseConductorSizingMode: this.phaseConductorSizingMode!}));

    this.isValidPhaseConductorSizingMode = this.isPhaseCondSizePresentInOptions();
  }
}