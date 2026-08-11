import { Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoadFacade, Loading, LoadingOptions, TruePowerOptions } from '@hcworkspace/electricaldomain/load/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import {
  decimalPlaceFormatter,
  isNumberValid,
  numberValidationErrorShort,
  numberValidationErrorShortWithIntegerCheck,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { loader } from '../../transloco.scope';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { distinctUntilChanged, filter } from 'rxjs';

@Component({
  selector: 'mep-load-loading',
  templateUrl: './load-loading.component.html',
  styleUrls: ['./load-loading.component.scss', '../../../../../../common/styles/common.styles.scss'],
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatTooltipModule, ReactiveFormsModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'load',
      loader: loader,
    }),
  ],
})
export class LoadLoadingComponent implements OnInit {
  static validationGroup = 'Loading';

  readonly designCurrentInputName: string = 'designCurrent';
  readonly truePowerInputName: string = 'truePower';
  readonly powerFactorInputName: string = 'powerFactor';
  readonly thirdHarmonicInputName: string = 'thirdHarmonic';

  isInputEnabledSignal: Signal<boolean>;

  isValidDesignCurrent: boolean;
  isValidPowerFactor: boolean;
  isValidThirdHarmonic: boolean;
  isValidTruePower: boolean;

  loading: Loading | null | undefined;
  loadingOptions: LoadingOptions | null | undefined;
  truePowerOptions: TruePowerOptions | undefined;
  truePowerPlaceholder: string;
  designCurrent: number | undefined;
  calculatedTruePower: number | undefined;

  formatDesignCurrent!: boolean;
  formatCalculatedTruePower!: boolean;

  constructor(
    private readonly loadFacade: LoadFacade,
    private translocoService: TranslocoService,
    private applyService: ApplyStateService
  ) {
    this.isValidDesignCurrent = true;
    this.isValidPowerFactor = true;
    this.isValidThirdHarmonic = true;
    this.isValidTruePower = true;
    this.truePowerPlaceholder = this.translocoService.translate('load.loading.truePower');

    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;

    this.initializeFormating();

    this.loadFacade.fetchedLoadingOptions$
      .pipe(
        filter((loadingOptions): loadingOptions is LoadingOptions => loadingOptions != null),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((loadingOptions) => {
        //console.log('%cIn fetchedLoadingOptions$.pipe()', 'background: black; color: LightGreen');

        this.loadingOptions = loadingOptions;

        //console.log("%ctruePowerOptions %o", "background: black; color: LightGreen", this.truePowerOptions);

        this.ValidateLoading();
      });

    this.loadFacade.fetchedLoad$
      .pipe(
        filter((loading): loading is { loading: Loading } => loading != null),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((load) => {
        //console.log('%cIn fetchedLoad$.pipe() in mep-load-loading', 'background: black; color: LightGreen');
        this.loading = load.loading ? { ...load.loading } : null;
        this.initializeDesignCurrent();

        this.ValidateLoading();

        //console.log("%cLoading %o", "background: black; color: LightGreen", this.loading);
      });

    this.loadFacade.truePowerOptions$
      .pipe(
        filter((truePowerOpts): truePowerOpts is TruePowerOptions => truePowerOpts != null),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((truePowerOpts) => {
        //console.log('%cIn truePowerOptions$.pipe() in mep-load-loading', 'background: black; color: LightGreen');

        this.truePowerOptions = truePowerOpts;
        this.initializeCalculatedTruePower();

        //console.log("%ctruePowerOptions %o", "background: black; color: LightGreen", this.truePowerOptions);

        this.isValidTruePower = this.hasVoltage()
          ? isNumberValid(this.calculatedTruePower, this.truePowerOptions)
          : true;

        this.truePowerPlaceholder = this.hasVoltage()
          ? this.translocoService.translate('load.loading.truePower')
          : this.translocoService.translate('load.general.notApplicable');

        this.loadFacade.updateDetailsValidationErrors(
          this.isValidTruePower,
          LoadLoadingComponent.validationGroup,
          this.truePowerInputName
        );
      });
  }

  initializeFormating(): void {
    // During the initialization of the component, the designCurrent (i.e. "Design Current (A)") is formated to the correct number of decimal places.
    // Case 1: If the value of the designCurrent was obtained during a calculation i.e. when the user modifies the calculatedTruePower (i.e. "True Power (W)")
    // then the formating is needed.
    // Case 2: However, if the value of the designCurrent was set by the user, then the formating is not needed.
    // Currently we do not have a mechanism to determine if we are dealing with case 1 or 2, so we will always format the value to the correct number of decimal places.
    // TODO: We could add a flag to the loading object in the state to determine if the value was calculated or set by the user as a future improvement.
    this.formatDesignCurrent = true;

    // During the initialization of the component, the calculatedTruePower (i.e. "True Power (W)") is formated to the correct number of decimal places.
    // Case 1: If the value of the calculatedTruePower was obtained during a calculation
    // i.e. when the user modifies the designCurrent (i.e. "Design Current (A)") or the loading!.powerFactor (i.e. "Power Factor")
    // then the formating is needed.
    // Case 2: However, if the value of the calculatedTruePower was set by the user, then the formating is not needed.
    // Currently we do not have a mechanism to determine if we are dealing with case 1 or 2, so we will always format the value to the correct number of decimal places.
    // TODO: We could add a flag to the truePowerOptions object in the state to determine if the value was calculated or set by the user as a future improvement.
    this.formatCalculatedTruePower = true;
  }

  initializeDesignCurrent(): void {
    if (!this.loading || !this.loadingOptions) {
      return;
    }

    if (this.formatDesignCurrent) {
      this.designCurrent = decimalPlaceFormatter(this.loading.current, this.loadingOptions.current.decimalPlaces);
    } else {
      this.designCurrent = this.loading.current;
    }
  }

  initializeCalculatedTruePower(): void {
    if (!this.truePowerOptions) {
      return;
    }

    if (this.formatCalculatedTruePower) {
      this.calculatedTruePower = decimalPlaceFormatter(
        this.truePowerOptions.calculatedTruePower,
        this.truePowerOptions.decimalPlaces
      );
    } else {
      this.calculatedTruePower = this.truePowerOptions.calculatedTruePower;
    }
  }

  ValidateLoading(): void {
    if (!this.loadingOptions || !this.loading) {
      return;
    }

    if (this.loadingOptions.current) {
      this.isValidDesignCurrent = isNumberValid(this.designCurrent, this.loadingOptions.current);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDesignCurrent,
      LoadLoadingComponent.validationGroup,
      this.designCurrentInputName
    );

    if (this.loadingOptions.powerFactor) {
      this.isValidPowerFactor = isNumberValid(this.loading.powerFactor, this.loadingOptions.powerFactor);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidPowerFactor,
      LoadLoadingComponent.validationGroup,
      this.powerFactorInputName
    );

    if (this.loadingOptions.thirdHarmonic) {
      this.isValidThirdHarmonic = isNumberValid(this.loading.thirdHarmonic, this.loadingOptions.thirdHarmonic);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidThirdHarmonic,
      LoadLoadingComponent.validationGroup,
      this.thirdHarmonicInputName
    );
  }

  ngOnInit(): void {}

  showDesignCurrentAdditionalInfo(): boolean {
    var additionalInfo = this.loadingOptions!.current.additionalInfo;
    return additionalInfo !== undefined && additionalInfo !== null;
  }

  isLoadingValid(voltage: number, options: NumberOptions): boolean {
    return isNumberValid(voltage, options);
  }

  hasVoltage(): boolean {
    //console.log(this.truePowerOptions?.voltage);
    return this.truePowerOptions !== undefined ? this.truePowerOptions?.voltage != 0 : false;
  }

  onDesignCurrentEditing(model: NgModel): void {
    if (!this.loadingOptions?.current) {
      return;
    }

    this.isValidDesignCurrent = isNumberValid(model.value, this.loadingOptions.current);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDesignCurrent,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onDesignCurrentEditComplete(designCurrent: number | null): void {
    if (!this.loadingOptions?.current || !designCurrent) {
      return;
    }

    this.isValidDesignCurrent = isNumberValid(designCurrent, this.loadingOptions.current);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (this.isValidDesignCurrent) {
      this.formatDesignCurrent = false;
      this.formatCalculatedTruePower = true;
    }
    this.loadFacade.updateDesignCurrent(designCurrent!);
  }

  get truePower(): number | null {
    if (!this.calculatedTruePower) {
      return null;
    }

    return this.hasVoltage() ? this.calculatedTruePower : null;
  }

  set truePower(truePower: number | null) {
    this.calculatedTruePower = truePower ?? 0;
  }

  onTruePowerEditing(model: NgModel) {
    if (!this.truePowerOptions) {
      return;
    }

    this.isValidTruePower = isNumberValid(model.value, this.truePowerOptions);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidTruePower,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onTruePowerEditComplete(truePower: number | null) {
    if (!this.truePowerOptions || !truePower) {
      return;
    }
    this.loadFacade.updateTruePower(truePower!);

    this.isValidTruePower = isNumberValid(truePower, this.truePowerOptions);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (this.isValidTruePower) {
      this.formatDesignCurrent = true;
      this.formatCalculatedTruePower = false;
    }
  }

  onPowerFactorEditing(model: NgModel) {
    if (!this.loadingOptions?.powerFactor) {
      return;
    }

    this.isValidPowerFactor = isNumberValid(model.value, this.loadingOptions.powerFactor);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidPowerFactor,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onPowerFactorEditComplete(powerFactor: number | null) {
    if (!this.loadingOptions?.powerFactor || !powerFactor) {
      return;
    }
    this.loadFacade.updatePowerFactor(powerFactor!);

    this.isValidPowerFactor = isNumberValid(powerFactor, this.loadingOptions.powerFactor);

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    if (this.isValidPowerFactor) {
      this.formatCalculatedTruePower = true;
    }
  }

  onThirdHarmonicEditing(model: NgModel) {
    if (!this.loadingOptions?.thirdHarmonic) {
      return;
    }

    this.isValidThirdHarmonic = isNumberValid(model.value, this.loadingOptions.thirdHarmonic);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidThirdHarmonic,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onThirdHarmonicEditComplete(thirdHarmonic: number | null) {
    if (!this.loadingOptions?.thirdHarmonic || !thirdHarmonic) {
      return;
    }

    this.loadFacade.updateThirdHarmonic(thirdHarmonic!);
    this.isValidThirdHarmonic = isNumberValid(thirdHarmonic, this.loadingOptions.thirdHarmonic);
  }

  getStringError(propertyName: string, numberOpts: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOpts);
  }

  getStringErrorWithIntegerCheck(propertyName: string, value: number, numberOpts: NumberOptions): string {
    return numberValidationErrorShortWithIntegerCheck(propertyName, value, numberOpts, this.translocoService);
  }
}
