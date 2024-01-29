import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngrx/store';
import { decimalPlaceFormatter, isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { Diversity, DiversityOptions, LoadEntity } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { setDiversityFactor, setIsDuty } from '../../../../../../load/data-access/src/lib/+state/load.actions';

@Component({
  selector: 'mep-load-diversity',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
  ],
  templateUrl: './load-diversity.component.html',
  styleUrls: ['./load-diversity.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadDiversityComponent implements OnInit {
  diversity: Diversity | undefined;
  diversityOptions: DiversityOptions | undefined;

  isValidDiversityFactor: boolean;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.initialize();

    this.isValidDiversityFactor = true;
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-diversity');

    this.loadFacade.fetchedLoad$.pipe().subscribe(load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-diversity', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.diversity = load.diversity;
      }
    });

    this.loadFacade.diversityOptions$.pipe().subscribe(diversityOpts => {
      //console.log('%cIn earthFaultDisconnectionTimeOptions$.pipe() in mep-load-diversity', 'background: black; color: LightGreen');
      if (diversityOpts !== null && diversityOpts !== undefined) {
        this.diversityOptions = diversityOpts;
      }
    });
  }

  //
  // "Show" region
  //

  showDiversity(): boolean {
    return this.diversityOptions !== undefined &&
      this.diversityOptions.diversityFactor !== undefined && this.diversityOptions.diversityFactor.available &&
      this.diversityOptions.isDuty !== undefined && this.diversityOptions.isDuty.available &&
      this.diversityOptions!.calculatedDiversityFactor !== undefined;
  }

  //
  // "Diversity type" region
  //

  onClickDuty(): void {
    console.log("Duty chip clicked");
    this.diversity!.isDuty = true;

    //console.log("Called the \"setIsDuty\" action");
    this.store!.dispatch(setIsDuty({ isDuty: this.diversity!.isDuty }));
  }

  onClickStandby(): void {
    console.log("Standby chip clicked");
    this.diversity!.isDuty = false;

    //console.log("Called the \"setIsDuty\" action");
    this.store!.dispatch(setIsDuty({ isDuty: this.diversity!.isDuty }));
  }

  isDuty(): boolean {
    return this.diversity!.isDuty === true;
  }

  isStandby(): boolean {
    return this.diversity!.isDuty === false;
  }

  //
  // "Diversity Factor" region
  //

  isDiversityFactorEnabled(): boolean {
    return this.isDuty();
  }

  get diversityFactor(): number {
    var diversityFactorValue = this.isDiversityFactorEnabled()
      ? this.diversity!.diversityFactor
      : this.diversityOptions!.calculatedDiversityFactor;

    var uiDiversityFactor = decimalPlaceFormatter(diversityFactorValue, this.diversityOptions!.diversityFactor.decimalPlaces);
    return uiDiversityFactor;
  }
  set diversityFactor(value: number) {
    if (this.isDiversityFactorEnabled()) {
      this.diversity!.diversityFactor = value;
    }
  }

  onUpdateDiversityFactor(): void {
    //console.log("Entered the \"onUpdateDiversityFactor\" function");
    this.isValidDiversityFactor = isNumberValid(this.diversity!.diversityFactor, this.diversityOptions!.diversityFactor);

    if (this.isValidDiversityFactor) {
      //console.log("Called the \"setDiversityFactor\" action");
      this.store!.dispatch(setDiversityFactor({ diversityFactor: this.diversity!.diversityFactor }));
    }
  }

  //
  // "Strings" region
  //

  getStringDiversity(): string {
    // en string
    return "Diversity";

    // nl string
    //return "Gelijktijdigheid";
  }

  getStringDuty(): string {
    // en string
    return "Duty";

    // nl string
    //return "Actief";
  }

  getStringStandby(): string {
    // en string
    return "Standby";

    // nl string
    //return "Standby";
  }

  getStringDiversityFactorError(): string {
    var decimalPlaces = this.diversityOptions!.diversityFactor.decimalPlaces;

    // en string
    return `Diversity must be a number with a maximum of
    ${decimalPlaces} decimal places, such that
    ${decimalPlaceFormatter(this.diversityOptions!.diversityFactor.minValue, decimalPlaces)} ≤ Diversity ≤
    ${decimalPlaceFormatter(this.diversityOptions!.diversityFactor.maxValue, decimalPlaces)}`

    // nl string
    // return `Diversity must be a number with a maximum of
    // ${decimalPlaces} decimal places, such that
    // ${decimalPlaceFormatter(this.diversityOptions!.diversityFactor.minValue, decimalPlaces)} ≤ Diversity ≤
    // ${decimalPlaceFormatter(this.diversityOptions!.diversityFactor.maxValue, decimalPlaces)}`
  }
}
