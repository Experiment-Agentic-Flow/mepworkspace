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
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-load-diversity',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
    TranslocoDirective
  ],
  templateUrl: './load-diversity.component.html',
  styleUrls: ['./load-diversity.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadDiversityComponent implements OnInit {
  diversity: Diversity | undefined;
  diversityOptions: DiversityOptions | undefined;

  isValidDiversityFactor: boolean;

  decimalPlaces: number = 0;
  minDiversity: number = 0;
  maxDiversity: number = 0;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.initialize();

    this.isValidDiversityFactor = true;
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-diversity');

    this.loadFacade.fetchedLoad$.subscribe(load => {
      //console.log('%cIn fetchedLoad$ in mep-load-diversity', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.diversity = load.diversity;
      }
    });

    this.loadFacade.diversityOptions$.subscribe(diversityOpts => {
      //console.log('%cIn diversityOptions$ in mep-load-diversity', 'background: black; color: LightGreen');
      this.diversityOptions = diversityOpts;
    });

    this.decimalPlaces = this.diversityOptions?.diversityFactor.decimalPlaces ?? 0;

    console.log('param1 %d', this.diversityOptions?.diversityFactor?.minValue ?? 0);
    console.log('param2 %d', this.diversityOptions?.diversityFactor?.decimalPlaces ?? 0);
    this.minDiversity = decimalPlaceFormatter(
      this.diversityOptions?.diversityFactor?.minValue ?? 0,
      this.diversityOptions?.diversityFactor?.decimalPlaces ?? 0
    );

    this.maxDiversity = decimalPlaceFormatter(
      this.diversityOptions?.diversityFactor?.maxValue ?? 0,
      this.diversityOptions?.diversityFactor?.decimalPlaces ?? 0
    );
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
    return this.diversity!.isDuty;
  }

  isStandby(): boolean {
    return !this.diversity!.isDuty;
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
}
