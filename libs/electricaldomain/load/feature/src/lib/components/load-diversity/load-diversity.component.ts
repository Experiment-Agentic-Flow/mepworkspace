import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { TranslocoDirective } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import {
  isNumberValid,
  numberValidationErrorShort,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import {
  Diversity,
  DiversityOptions,
  LoadEntity,
} from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { setIsDuty } from '../../../../../../load/data-access/src/lib/+state/load.actions';

@Component({
  selector: 'mep-load-diversity',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, FormsModule, MatChipsModule, MatInputModule, TranslocoDirective],
  templateUrl: './load-diversity.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./load-diversity.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadDiversityComponent implements OnInit {
  static validationGroup = 'Diversity';

  readonly diversityFactorInputName: string = 'diversityFactor';

  private _diversityFactor: number | null = null;

  isInputEnabledSignal: Signal<boolean>;

  diversity: Diversity | undefined;
  diversityOptions: DiversityOptions | undefined;

  isValidDiversityFactor: boolean = true;

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>
  ) {
    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;
    this.initialize();
  }

  initialize(): void {
    //console.log('initialize in mep-load-diversity');

    this.loadFacade.fetchedLoad$.pipe(takeUntilDestroyed()).subscribe((load) => {
      //console.log('%cIn fetchedLoad$ in mep-load-diversity', 'background: black; color: LightGreen');

      if (load !== null) {
        this.diversity = load?.diversity;
        this._diversityFactor = this.diversity?.diversityFactor ?? null;
      }
    });

    this.loadFacade.diversityOptions$.pipe(takeUntilDestroyed()).subscribe((diversityOpts) => {
      //console.log('%cIn diversityOptions$ in mep-load-diversity', 'background: black; color: LightGreen');
      this.diversityOptions = diversityOpts;
    });
  }

  ngOnInit(): void {
    if (this.diversityOptions?.diversityFactor) {
      this.isValidDiversityFactor = isNumberValid(this._diversityFactor, this.diversityOptions.diversityFactor);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDiversityFactor,
      LoadDiversityComponent.validationGroup,
      this.diversityFactorInputName
    );
  }

  showDiversity(): boolean {
    return (
      this.diversityOptions !== undefined &&
      this.diversityOptions.diversityFactor !== undefined &&
      this.diversityOptions.diversityFactor.available &&
      this.diversityOptions.isDuty !== undefined &&
      this.diversityOptions.isDuty.available &&
      this.diversityOptions!.calculatedDiversityFactor !== undefined
    );
  }

  onClickDuty(): void {
    console.log('Duty chip clicked');

    if (!this.diversity || this.isDuty()) {
      return;
    }

    this.diversity.isDuty = true;

    this.validateDiversityFactor(this.diversityFactor);

    //console.log("Called the \"setIsDuty\" action");
    this.store!.dispatch(setIsDuty({ isDuty: this.diversity.isDuty }));
  }

  onClickStandby(): void {
    console.log('Standby chip clicked');

    if (!this.diversity || this.isStandby()) {
      return;
    }

    this.diversity.isDuty = false;

    // Set the Diversity Factor validity to 'true' while we have Standby Diversity:
    this.isValidDiversityFactor = true;

    this.loadFacade.updateDetailsValidationErrors(
      true,
      LoadDiversityComponent.validationGroup,
      this.diversityFactorInputName
    );

    //console.log("Called the \"setIsDuty\" action");
    this.store!.dispatch(setIsDuty({ isDuty: this.diversity.isDuty }));
  }

  isDuty(): boolean {
    return this.diversity?.isDuty ?? false;
  }

  isStandby(): boolean {
    return !this.isDuty();
  }

  //
  // "Diversity Factor" region
  //

  get diversityFactor(): number | null {
    return this.isDuty() ? this._diversityFactor : (this.diversityOptions?.calculatedDiversityFactor ?? null);
  }
  set diversityFactor(value: number | null) {
    if (this.isDuty()) {
      this._diversityFactor = value;
    }
  }

  onDiversityFactorEditing(diversityFactor: number | null): void {
    this.validateDiversityFactor(diversityFactor);
  }

  validateDiversityFactor(diversityFactor: number | null): void {
    if (!this.diversityOptions?.diversityFactor) {
      return;
    }

    this.isValidDiversityFactor = isNumberValid(diversityFactor, this.diversityOptions.diversityFactor);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDiversityFactor,
      LoadDiversityComponent.validationGroup,
      this.diversityFactorInputName
    );
  }

  onDiversityFactorEditComplete(diversityFactor: number | null): void {
    if (!this.diversityOptions?.diversityFactor) {
      return;
    }

    this.isValidDiversityFactor = isNumberValid(diversityFactor, this.diversityOptions.diversityFactor);

    this.loadFacade.updateDiversityFactor(diversityFactor!);
  }

  getStringError(propertyName: string, numberOpts: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOpts);
  }
}
