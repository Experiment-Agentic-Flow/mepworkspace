import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, type OnInit } from '@angular/core';
import { LoadEntity, Loading, LoadingOptions, TruePowerOptions } from '@hcworkspace/electricaldomain/load/data-access';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { FormsModule } from '@angular/forms';
import { decimalPlaceFormatter, isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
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


  hasVoltage(): boolean {
    console.log(this.truePowerOptions?.voltage);
    if(this.truePowerOptions !== undefined){
      return this.truePowerOptions?.voltage != 0;
    }
    return false;
  }

  getStringTruePower(): string {
    return "True Power";
  }

  get designCurrent(): number{
    return this.loadOptions?.current!;
  }

  get calculatedTruePower(): any {
    console.log(this.truePowerOptions);
    return this.hasVoltage() ? decimalPlaceFormatter(this.truePowerOptions?.calculatedTruePower!,
      this.truePowerOptions?.decimalPlaces!) : "N\\A";
  }

  get powerFactor(): number{
    return this.loadOptions?.powerFactor!;
  }

  set designCurrent(designCurrent: number){
    this.designCurrent = designCurrent;
  }

  set calculatedTruePower(calculatedTruePower: number){
    if(this.hasVoltage!){
      this.calculatedTruePower = calculatedTruePower;
    }
  }

  getStringCalculatedTruePower(): string {
    return "True Power";
  }

  getStringCalculatedTruePowerError(): string {
    return `True power must be a number
    ${this.truePowerOptions?.minValue} and ${this.truePowerOptions?.maxValue} with ${this.truePowerOptions?.decimalPlaces}
    decimal places`;
  }

  isValidTruePower(): boolean{
    const min = this.truePowerOptions?.minValueInclusive ? this.calculatedTruePower >= this.truePowerOptions?.minValue! : this.calculatedTruePower > this.truePowerOptions?.minValue!;
    const max = this.truePowerOptions?.maxValueInclusive ? this.calculatedTruePower <= this.truePowerOptions?.maxValue! :this.calculatedTruePower < this.truePowerOptions?.maxValue!;
    return min && max;
  }

  onUpdateTruePower(): void {
    //this.truePowerOptions.
    if(isNumberValid(this.calculatedTruePower, this.truePowerOptions!)){
    }
      //console.log("Called the \"setDiversityFactor\" action");
    //  this.store!.dispatch(setDiversityFactor({ diversityFactor: this.diversity!.diversityFactor }));
    //}
  }
}
