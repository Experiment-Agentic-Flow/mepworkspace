import { Component, OnInit } from '@angular/core';
import { MatChip, MatChipListbox, MatChipOption } from '@angular/material/chips';
import { SupplyEntity, SupplyFacade, setFrequency, setPhase } from '@hcworkspace/electricaldomain/supply/data-access';
import { Store } from '@ngrx/store';
import { SelectionOptions, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
  selector: 'mep-supply-connection-voltage',
  templateUrl: './supply-connection-voltage.component.html',
  styleUrls: ['./supply-connection-voltage.component.scss', '../../../../../../common/styles/common.modus.scss'],
})

export class SupplyConnectionVoltageComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {

    this.phase = Phase.Three;
    this.phaseOptions = null;
    this.frequency = 50;
    this.frequencyOptions = null;
  }


  //#region Properties

  //Phase
  phase: Phase;
  phaseOptions: SelectionOptions<Phase> | null;

  //Frequency
  frequency: number;
  frequencyOptions: SelectionOptions<number> | null;
  //#endregion

  ngOnInit(): void {
    //Initializing Phase
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {
      this.phase = supply?.phase ?? Phase.Three,
      this.frequency = supply?.frequency ?? 50
    });
    console.log("Phase initialized to:", this.phase);
    console.log("Frequency initialized to:", this.frequency);

    //Initalizing Phase Options
    console.log("Initializing PhaseOptions..");
    this.supplyFacade.fetchedPhaseOptions$.pipe().subscribe(phaseOpts => this.phaseOptions = phaseOpts ?? null);
    if (this.phaseOptions == null) {
      console.log("Phase options failed to initialize");
    } else {
      console.log("Phase options successfully initialized");
    }

    //Initalizing Frequency Options
    console.log("Initializing Frequency..");
    this.supplyFacade.fetchedFrequencyOptions$.pipe().subscribe(freqOpts => this.frequencyOptions = freqOpts ?? null);
    if (this.frequencyOptions == null) {
      console.log("Frequency options failed to initialize");
    } else {
      console.log("Frequency options successfully initialized");
    }
  }

  onClickPhase(phase: Phase | null | undefined): void {

    if (phase! != null) {
      console.log("Entered the \"onClickPhase\" function");
      this.phase = phase;
      console.log("Phase value set to:", this.phase);
      console.log("Called the \"setPhase\" action");
      this.store.dispatch(setPhase({ phase: this.phase }));
    } else {
      console.log("Phase value is undefined or null");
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
    item.highlighted = !item.highlighted;
     
  }
}
