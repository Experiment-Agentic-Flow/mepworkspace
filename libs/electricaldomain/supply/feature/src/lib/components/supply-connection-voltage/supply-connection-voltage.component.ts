import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChip, MatChipsModule } from '@angular/material/chips';
import { SupplyEntity, SupplyFacade, setFrequency } from '@hcworkspace/electricaldomain/supply/data-access';
import { Store } from '@ngrx/store';
import { ConnectionTypeComponent } from 'connection-type';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyConnectionTypeComponent } from '../supply-connection-type/supply-connection-type.component';
import { SupplySpecificPhaseComponent } from '../supply-specific-phase/supply-specific-phase.component';
import { SupplyVoltageModusComponent } from '../supply-voltage/supply-voltage-modus';
import { SupplyPhaseConductorSizingComponentSd } from '../supply-phase-conductor-sizing/supply-phase-conductor-sizing';
import { SupplyVoltagedropsettingModusComponent } from '../supply-voltagedropsetting/supply-voltagedrop-setting';
import { SupplyParallelSuppliesModusComponent } from '../supply-parallel-supplies/supply-parallel-supplies';

@Component({
  selector: 'mep-supply-connection-voltage',
  templateUrl: './supply-connection-voltage.component.html',
  styleUrls: ['./supply-connection-voltage.component.scss'],
  standalone: true,
  imports: [CommonModule, 
            FormsModule, 
            MatChipsModule,
            SupplyConnectionTypeComponent, 
            SupplySpecificPhaseComponent,
            SupplyVoltageModusComponent,
            SupplyPhaseConductorSizingComponentSd,
            SupplyVoltagedropsettingModusComponent,
            SupplyParallelSuppliesModusComponent
    ]
})

export class SupplyConnectionVoltageComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.frequency = 50;
    this.frequencyOptions = null;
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
