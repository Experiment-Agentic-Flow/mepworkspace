import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, type OnInit } from '@angular/core';
import { LoadEntity, Loading, LoadingOptions, TruePowerOptions, calculateCurrent, calculateTruePower, calculateTruePowerSuccess } from '@hcworkspace/electricaldomain/load/data-access';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { FormsModule } from '@angular/forms';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-load-true-power',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
  ],
  templateUrl: './load-true-power.component.html',
  styleUrls: ['./load-true-power.component.scss'],
})
export class LoadTruePowerComponent implements OnInit {

  truePowerOptions: TruePowerOptions | undefined
  loadOptions: Loading | undefined

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>){

  }

  ngOnInit(): void {
    this.loadFacade.truePowerOptions$.pipe().subscribe(truePowerOpts => {
      //console.log('%cIn truePowerOptions$.pipe() in mep-load-true-power', 'background: black; color: LightGreen');
      if (truePowerOpts!== null && truePowerOpts !== undefined) {
        this.truePowerOptions = truePowerOpts;
      }
    });
  }

  showForm(): boolean {
    return this.truePowerOptions !== undefined;
  }

  hasVoltage(): boolean {
    //console.log(this.truePowerOptions?.voltage);
    return this.truePowerOptions !== undefined ? this.truePowerOptions?.voltage != 0 : false;
  }

  get calculatedTruePower(): any {
    console.log(this.truePowerOptions?.calculatedTruePower);
    return this.hasVoltage() ? decimalPlaceFormatter(Number(this.truePowerOptions?.calculatedTruePower!),
      this.truePowerOptions?.decimalPlaces!) : "N\\A";
  }


  set calculatedTruePower(calculatedTruePower: number){
    this.truePowerOptions!.calculatedTruePower = calculatedTruePower;
  }

  getStringCalculatedTruePower(): string {
    return "True Power (W)";
  }

  getStringCalculatedTruePowerError(): string {
    return numberValidationErrorShort(this.calculatedTruePower, this.truePowerOptions!);
  }

  isValidTruePower(): boolean{
    return isNumberValid(this.calculatedTruePower, this.truePowerOptions!);
  }

  onUpdateTruePower(): void {
    //console.log("Called update");
    console.log(this.calculatedTruePower);
    if(isNumberValid(this.calculatedTruePower, this.truePowerOptions!)){
      this.store.dispatch(calculateTruePowerSuccess({calculatedTruePower: this.calculatedTruePower}));
      console.log("Called the \"calculateCurrent\" action");
    }
  }

}
