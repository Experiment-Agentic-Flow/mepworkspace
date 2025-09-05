import { CommonModule } from '@angular/common';
import { Component, OnInit, Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChip, MatChipsModule } from '@angular/material/chips';
import { SupplyEntity, SupplyFacade, setFrequency } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyConnectionTypeComponent } from '../supply-connection-type/supply-connection-type.component';
import { SupplyParallelSuppliesComponent } from '../supply-parallel-supplies/supply-parallel-supplies.component';
import { SupplyPhaseConductorSizingComponent } from '../supply-phase-conductor-sizing/supply-phase-conductor-sizing.component';
import { SupplySpecificPhaseComponent } from '../supply-specific-phase/supply-specific-phase.component';
import { SupplyVoltageComponent } from '../supply-voltage/supply-voltage.component';
import { SupplyVoltagedropSettingComponent } from '../supply-voltagedrop-setting/supply-voltagedrop-setting.component';

@Component({
    selector: 'mep-supply-connection-voltage',
    templateUrl: './supply-connection-voltage.component.html',
    styleUrls: ['./supply-connection-voltage.component.scss'],
    imports: [CommonModule,
        FormsModule,
        MatChipsModule,
        SupplyConnectionTypeComponent,
        SupplySpecificPhaseComponent,
        SupplyVoltageComponent,
        SupplyPhaseConductorSizingComponent,
        SupplyVoltagedropSettingComponent,
        SupplyParallelSuppliesComponent,
        TranslocoDirective
    ]
})

export class SupplyConnectionVoltageComponent implements OnInit {
  
  isInputEnabledSignal: Signal<boolean>;

  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.frequency = 50;
    this.frequencyOptions = null;
    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }
  //#region Properties
  //Frequency
  frequency: number;
  frequencyOptions: SelectionOptions<number> | null;
  //#endregion

  ngOnInit(): void {
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => { this.frequency = supply?.frequency ?? 50 });
    console.log("Frequency initialized to:", this.frequency);
    
    //Initalizing Frequency Options
    console.log("Initializing Frequency..");
    this.supplyFacade.fetchedFrequencyOptions$.pipe().subscribe(freqOpts => this.frequencyOptions = freqOpts ?? null);
    if (this.frequencyOptions == null) {
      console.log("Frequency options failed to initialize");
    } else {
      console.log("Frequency options successfully initialized");
    }
  }

  onClickFreq(freq: number | null | undefined): void {

    if (freq! != null) {
      if(freq != this.frequency){
        console.log("Entered the \"onClickFreq\" function");
        this.frequency = freq;
        console.log("Frequency value set to:", this.frequency);
        console.log("Called the \"setFrequency\" action");
        this.store.dispatch(setFrequency({ frequency: this.frequency }));
      }
      
    } else {
      console.log("Frequency value is undefined or null");
    }
  }

  selectChip(item: MatChip): void {
    item._animationsDisabled = true;
  }
}
