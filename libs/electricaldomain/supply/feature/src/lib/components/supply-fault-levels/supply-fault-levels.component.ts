import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Output,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import {
  FaultCurrent,
  PowerFactor,
  Re,
  SupplyEntity,
  SupplyFacade,
  Xe,
  Ze,
  setFaultLevelFaultCurrent,
  setFaultLevelPowerFactor,
  setFaultLevelRe,
  setFaultLevelXe,
  setFaultLevelZe,
  setProtectiveEquipotentialBonding,
  setSystemEarthing,
} from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import * as CommonConstants from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  FaultLevelOptions,
  FaultLevels,
  NumberOptions,
  SelectionOptions,
  SystemEarthing,
  TtEarthingSettings,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import {
  decimalPlaceFormatter,
  isNumberValid,
  numberValidationErrorShort,
} from '../../../../../../common/data-access/src/lib/common.functions';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

@Component({
  selector: 'mep-supply-fault-levels',
  templateUrl: './supply-fault-levels.component.html',
  styleUrls: ['./supply-fault-levels.component.scss'],
  imports: [CommonModule, FormsModule, MatChipsModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyFaultLevelsComponent {
  static validationGroup: string = CommonConstants.FaultLevels;

  readonly phaseFaultLevelFaultCurrentInputName: string = CommonConstants.phaseFaultLevel + FaultCurrent;
  readonly phaseFaultLevelPowerFactorInputName: string = CommonConstants.phaseFaultLevel + PowerFactor;
  readonly phaseFaultLevelZeInputName: string = CommonConstants.phaseFaultLevel + Ze;
  readonly phaseFaultLevelReInputName: string = CommonConstants.phaseFaultLevel + Re;
  readonly phaseFaultLevelXeInputName: string = CommonConstants.phaseFaultLevel + Xe;

  readonly earthFaultLevelFaultCurrentInputName: string = CommonConstants.earthFaultLevel + FaultCurrent;
  readonly earthFaultLevelPowerFactorInputName: string = CommonConstants.earthFaultLevel + PowerFactor;
  readonly earthFaultLevelZeInputName: string = CommonConstants.earthFaultLevel + Ze;
  readonly earthFaultLevelReInputName: string = CommonConstants.earthFaultLevel + Re;
  readonly earthFaultLevelXeInputName: string = CommonConstants.earthFaultLevel + Xe;

  phaseFaultLevels: FaultLevels | null = null;
  earthFaultLevels: FaultLevels | null = null;
  phaseFaultLevelsOptions: FaultLevelOptions | undefined;
  earthFaultLevelsOptions: FaultLevelOptions | undefined;

  SystemEarthing = SystemEarthing;
  systemEarthing: SystemEarthing | undefined;
  systemEarthingOptions: SelectionOptions<SystemEarthing> | undefined;
  ttEarthingSettings: TtEarthingSettings | undefined;

  faultLevelsTooltipText: string;

  isInputEnabledSignal: Signal<boolean>;

  @Output() isValidPhaseFaultLevels = new EventEmitter();
  @Output() isValidEarthFaultLevels = new EventEmitter();

  isValidPhaseFaultLevelFaultCurrent: boolean;
  isValidPhaseFaultLevelPowerFactor: boolean;
  isValidPhaseFaultLevelZe: boolean;
  isValidPhaseFaultLevelRe: boolean;
  isValidPhaseFaultLevelXe: boolean;
  isValidEarthFaultLevelFaultCurrent: boolean;
  isValidEarthFaultLevelPowerFactor: boolean;
  isValidEarthFaultLevelZe: boolean;
  isValidEarthFaultLevelRe: boolean;
  isValidEarthFaultLevelXe: boolean;

  formatPhaseFaultLevelFaultCurrent!: boolean;
  formatPhaseFaultLevelPowerFactor!: boolean;
  formatPhaseFaultLevelZe!: boolean;
  formatPhaseFaultLevelRe!: boolean;
  formatPhaseFaultLevelXe!: boolean;
  formatEarthFaultLevelFaultCurrent!: boolean;
  formatEarthFaultLevelPowerFactor!: boolean;
  formatEarthFaultLevelZe!: boolean;
  formatEarthFaultLevelRe!: boolean;
  formatEarthFaultLevelXe!: boolean;

  constructor(
    private supplyFacade: SupplyFacade,
    private readonly store: Store<SupplyEntity>,
    private translocoService: TranslocoService,
    private applyService: ApplyStateService
  ) {
    this.faultLevelsTooltipText = this.translocoService.translate('supply.faultLevels.faultLevelsTooltipText');

    this.isValidPhaseFaultLevelFaultCurrent = true;
    this.isValidPhaseFaultLevelPowerFactor = true;
    this.isValidPhaseFaultLevelZe = true;
    this.isValidPhaseFaultLevelRe = true;
    this.isValidPhaseFaultLevelXe = true;
    this.isValidEarthFaultLevelFaultCurrent = true;
    this.isValidEarthFaultLevelPowerFactor = true;
    this.isValidEarthFaultLevelZe = true;
    this.isValidEarthFaultLevelRe = true;
    this.isValidEarthFaultLevelXe = true;

    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;

    this.initializeFormating();

    supplyFacade.clearFaultConditionsValidationErrors(SupplyFaultLevelsComponent.validationGroup);

    supplyFacade.fetchedSupply$.pipe(takeUntilDestroyed()).subscribe((supply) => {
      this.systemEarthing = supply?.systemEarthing;
      this.ttEarthingSettings = supply?.ttEarthingSettings;
    });

    supplyFacade.phaseFaultLevels$.pipe(takeUntilDestroyed()).subscribe((phaseFaultLevels) => {
      this.phaseFaultLevels = phaseFaultLevels ? { ...phaseFaultLevels } : null;
      this.validatePhaseFaultLevels();
    });

    supplyFacade.earthFaultLevels$.pipe(takeUntilDestroyed()).subscribe((earthFaultLevels) => {
      this.earthFaultLevels = earthFaultLevels ? { ...earthFaultLevels } : null;
      this.validateEarthFaultLevels();
    });

    supplyFacade.phaseFaultLevelsOptions$.pipe(takeUntilDestroyed()).subscribe((phaseFaultLvlOpts) => {
      this.phaseFaultLevelsOptions = phaseFaultLvlOpts;
      this.validatePhaseFaultLevels();
    });

    supplyFacade.earthFaultLevelsOptions$.pipe(takeUntilDestroyed()).subscribe((earthFaultLvlOpts) => {
      this.earthFaultLevelsOptions = earthFaultLvlOpts;
      this.validateEarthFaultLevels();
    });

    supplyFacade.fetchedSystemEarthingOptions$.pipe(takeUntilDestroyed()).subscribe((sysEarthOpts) => {
      this.systemEarthingOptions = sysEarthOpts;
    });
  }

  //
  // region: hiding elements
  //

  hideEntireFaultLevelsForm(): boolean {
    return this.hidePhaseFaultLevelsForm() && this.hideEarthFaultLevelsForm();
  }

  hidePhaseFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.phaseFaultLevelsOptions!);
  }

  hideEarthFaultLevelsForm(): boolean {
    return this.anyUnavailableOptionsInFaultLevelOptions(this.earthFaultLevelsOptions!);
  }

  anyUnavailableOptionsInFaultLevelOptions(faultLevelOptions: FaultLevelOptions): boolean {
    let property: keyof FaultLevelOptions;

    for (property in faultLevelOptions) {
      //console.log(`${property}: ${faultLevelOptions[property].available}`);
      if (!faultLevelOptions[property].available) {
        return true;
      }
    }

    return false;
  }

  //
  // region: get and set for Phase Fault Level properties
  //

  get phaseFaultLevelFaultCurrent(): number {
    if (!this.phaseFaultLevels || !this.phaseFaultLevelsOptions) {
      return 0;
    }

    return this.formatPhaseFaultLevelFaultCurrent
      ? decimalPlaceFormatter(
          this.phaseFaultLevels.faultCurrent,
          this.phaseFaultLevelsOptions.faultCurrent.decimalPlaces
        )
      : this.phaseFaultLevels.faultCurrent;
  }
  set phaseFaultLevelFaultCurrent(value: number) {
    if (!this.phaseFaultLevels) {
      return;
    }

    this.phaseFaultLevels.faultCurrent = value;
    this.formatPhaseFaultLevelFaultCurrent = false;
  }

  get phaseFaultLevelPowerFactor(): number {
    if (!this.phaseFaultLevels || !this.phaseFaultLevelsOptions) {
      return 0;
    }

    return this.formatPhaseFaultLevelPowerFactor
      ? decimalPlaceFormatter(this.phaseFaultLevels.powerFactor, this.phaseFaultLevelsOptions.powerFactor.decimalPlaces)
      : this.phaseFaultLevels.powerFactor;
  }
  set phaseFaultLevelPowerFactor(value: number) {
    if (!this.phaseFaultLevels) {
      return;
    }

    this.phaseFaultLevels.powerFactor = value;
    this.formatPhaseFaultLevelPowerFactor = false;
  }

  get phaseFaultLevelZe(): number {
    if (!this.phaseFaultLevels || !this.phaseFaultLevelsOptions) {
      return 0;
    }

    return this.formatPhaseFaultLevelZe
      ? decimalPlaceFormatter(this.phaseFaultLevels.ze, this.phaseFaultLevelsOptions.ze.decimalPlaces)
      : this.phaseFaultLevels.ze;
  }
  set phaseFaultLevelZe(value: number) {
    if (!this.phaseFaultLevels) {
      return;
    }

    this.phaseFaultLevels.ze = value;
    this.formatPhaseFaultLevelZe = false;
  }

  get phaseFaultLevelRe(): number {
    if (!this.phaseFaultLevels || !this.phaseFaultLevelsOptions) {
      return 0;
    }

    return this.formatPhaseFaultLevelRe
      ? decimalPlaceFormatter(this.phaseFaultLevels.re, this.phaseFaultLevelsOptions.re.decimalPlaces)
      : this.phaseFaultLevels.re;
  }
  set phaseFaultLevelRe(value: number) {
    if (!this.phaseFaultLevels) {
      return;
    }

    this.phaseFaultLevels.re = value;
    this.formatPhaseFaultLevelRe = false;
  }

  get phaseFaultLevelXe(): number {
    if (!this.phaseFaultLevels || !this.phaseFaultLevelsOptions) {
      return 0;
    }

    return this.formatPhaseFaultLevelXe
      ? decimalPlaceFormatter(this.phaseFaultLevels.xe, this.phaseFaultLevelsOptions.xe.decimalPlaces)
      : this.phaseFaultLevels.xe;
  }
  set phaseFaultLevelXe(value: number) {
    if (!this.phaseFaultLevels) {
      return;
    }

    this.phaseFaultLevels.xe = value;
    this.formatPhaseFaultLevelXe = false;
  }

  //
  // region: get and set for Earth Fault Level properties
  //

  get earthFaultLevelFaultCurrent(): number {
    if (!this.earthFaultLevels || !this.earthFaultLevelsOptions) {
      return 0;
    }

    return this.formatEarthFaultLevelFaultCurrent
      ? decimalPlaceFormatter(
          this.earthFaultLevels.faultCurrent,
          this.earthFaultLevelsOptions.faultCurrent.decimalPlaces
        )
      : this.earthFaultLevels.faultCurrent;
  }
  set earthFaultLevelFaultCurrent(value: number) {
    if (!this.earthFaultLevels) {
      return;
    }

    this.earthFaultLevels.faultCurrent = value;
    this.formatEarthFaultLevelFaultCurrent = false;
  }

  get earthFaultLevelPowerFactor(): number {
    if (!this.earthFaultLevels || !this.earthFaultLevelsOptions) {
      return 0;
    }

    return this.formatEarthFaultLevelPowerFactor
      ? decimalPlaceFormatter(this.earthFaultLevels.powerFactor, this.earthFaultLevelsOptions.powerFactor.decimalPlaces)
      : this.earthFaultLevels.powerFactor;
  }
  set earthFaultLevelPowerFactor(value: number) {
    if (!this.earthFaultLevels) {
      return;
    }

    this.earthFaultLevels.powerFactor = value;
    this.formatEarthFaultLevelPowerFactor = false;
  }

  get earthFaultLevelZe(): number {
    if (!this.earthFaultLevels || !this.earthFaultLevelsOptions) {
      return 0;
    }

    return this.formatEarthFaultLevelZe
      ? decimalPlaceFormatter(this.earthFaultLevels.ze, this.earthFaultLevelsOptions.ze.decimalPlaces)
      : this.earthFaultLevels.ze;
  }
  set earthFaultLevelZe(value: number) {
    if (!this.earthFaultLevels) {
      return;
    }

    this.earthFaultLevels.ze = value;
    this.formatEarthFaultLevelZe = false;
  }

  get earthFaultLevelRe(): number {
    if (!this.earthFaultLevels || !this.earthFaultLevelsOptions) {
      return 0;
    }

    return this.formatEarthFaultLevelRe
      ? decimalPlaceFormatter(this.earthFaultLevels.re, this.earthFaultLevelsOptions.re.decimalPlaces)
      : this.earthFaultLevels.re;
  }
  set earthFaultLevelRe(value: number) {
    if (!this.earthFaultLevels) {
      return;
    }

    this.earthFaultLevels.re = value;
    this.formatEarthFaultLevelRe = false;
  }

  get earthFaultLevelXe(): number {
    if (!this.earthFaultLevels || !this.earthFaultLevelsOptions) {
      return 0;
    }

    return this.formatEarthFaultLevelXe
      ? decimalPlaceFormatter(this.earthFaultLevels.xe, this.earthFaultLevelsOptions.xe.decimalPlaces)
      : this.earthFaultLevels.xe;
  }
  set earthFaultLevelXe(value: number) {
    if (!this.earthFaultLevels) {
      return;
    }

    this.earthFaultLevels.xe = value;
    this.formatEarthFaultLevelXe = false;
  }

  //
  // region: onUpdate Phase Fault Level properties
  //

  onPhaseFaultLevelFaultCurrentEditing(model: NgModel): void {
    if (!this.phaseFaultLevelsOptions?.faultCurrent) {
      return;
    }

    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(model.value, this.phaseFaultLevelsOptions.faultCurrent);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelFaultCurrent,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelFaultCurrentEditComplete(faultCurrent: number | null): void {
    console.log('Entered the "onPhaseFaultLevelFaultCurrentEditComplete" function');

    if (!this.isValidPhaseFaultLevelFaultCurrent) {
      return;
    }

    console.log('Called the "setFaultLevelFaultCurrent" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(
      setFaultLevelFaultCurrent({ typeOfFaultLevel: CommonConstants.Phase, faultLevelFaultCurrent: faultCurrent! })
    );
    this.updateFormating(CommonConstants.Phase, this.phaseFaultLevelFaultCurrentInputName);
  }

  onPhaseFaultLevelPowerFactorEditing(model: NgModel): void {
    if (!this.phaseFaultLevelsOptions?.powerFactor) {
      return;
    }

    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(model.value, this.phaseFaultLevelsOptions.powerFactor);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelPowerFactor,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelPowerFactorEditComplete(powerFactor: number | null): void {
    console.log('Entered the "onPhaseFaultLevelPowerFactorEditComplete" function');

    if (!this.isValidPhaseFaultLevelPowerFactor) {
      return;
    }

    console.log('Called the "setFaultLevelPowerFactor" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(
      setFaultLevelPowerFactor({ typeOfFaultLevel: CommonConstants.Phase, faultLevelPowerFactor: powerFactor! })
    );
    this.updateFormating(CommonConstants.Phase, this.phaseFaultLevelPowerFactorInputName);
  }

  onPhaseFaultLevelZeEditing(model: NgModel): void {
    if (!this.phaseFaultLevelsOptions?.ze) {
      return;
    }

    this.isValidPhaseFaultLevelZe = isNumberValid(model.value, this.phaseFaultLevelsOptions.ze);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelZe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelZeEditComplete(ze: number | null): void {
    console.log('Entered the "onPhaseFaultLevelZeEditComplete" function');

    if (!this.isValidPhaseFaultLevelZe) {
      return;
    }

    console.log('Called the "setFaultLevelZe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelZe({ typeOfFaultLevel: CommonConstants.Phase, faultLevelZe: ze! }));
    this.updateFormating(CommonConstants.Phase, this.phaseFaultLevelZeInputName);
  }

  onPhaseFaultLevelReEditing(model: NgModel): void {
    if (!this.phaseFaultLevelsOptions?.re) {
      return;
    }

    this.isValidPhaseFaultLevelRe = isNumberValid(model.value, this.phaseFaultLevelsOptions.re);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelRe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelReEditComplete(re: number | null): void {
    console.log('Entered the "onPhaseFaultLevelReEditComplete" function');

    if (!this.isValidPhaseFaultLevelRe) {
      return;
    }

    console.log('Called the "setFaultLevelRe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelRe({ typeOfFaultLevel: CommonConstants.Phase, faultLevelRe: re! }));
    this.updateFormating(CommonConstants.Phase, this.phaseFaultLevelReInputName);
  }

  onPhaseFaultLevelXeEditing(model: NgModel): void {
    if (!this.phaseFaultLevelsOptions?.xe) {
      return;
    }

    this.isValidPhaseFaultLevelXe = isNumberValid(model.value, this.phaseFaultLevelsOptions.xe);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidPhaseFaultLevelXe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidPhaseFaultLevels();
  }
  onPhaseFaultLevelXeEditComplete(xe: number | null): void {
    console.log('Entered the "onPhaseFaultLevelXeEditComplete" function');

    if (!this.isValidPhaseFaultLevelXe) {
      return;
    }

    console.log('Called the "setFaultLevelXe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelXe({ typeOfFaultLevel: CommonConstants.Phase, faultLevelXe: xe! }));
    this.updateFormating(CommonConstants.Phase, this.phaseFaultLevelXeInputName);
  }

  //
  // region: onUpdate Earth Fault Level properties
  //

  onEarthFaultLevelFaultCurrentEditing(model: NgModel): void {
    if (!this.earthFaultLevelsOptions?.faultCurrent) {
      return;
    }

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(model.value, this.earthFaultLevelsOptions.faultCurrent);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelFaultCurrent,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelFaultCurrentEditComplete(faultCurrent: number | null): void {
    console.log('Entered the "onEarthFaultLevelFaultCurrentEditComplete" function');

    if (!this.isValidEarthFaultLevelFaultCurrent) {
      return;
    }

    console.log('Called the "setFaultLevelFaultCurrent" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(
      setFaultLevelFaultCurrent({ typeOfFaultLevel: CommonConstants.Earth, faultLevelFaultCurrent: faultCurrent! })
    );
    this.updateFormating(CommonConstants.Earth, this.earthFaultLevelFaultCurrentInputName);
  }

  onEarthFaultLevelPowerFactorEditing(model: NgModel): void {
    if (!this.earthFaultLevelsOptions?.powerFactor) {
      return;
    }

    this.isValidEarthFaultLevelPowerFactor = isNumberValid(model.value, this.earthFaultLevelsOptions.powerFactor);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelPowerFactor,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelPowerFactorEditComplete(powerFactor: number | null): void {
    console.log('Entered the "onEarthFaultLevelPowerFactorEditComplete" function');

    if (!this.isValidEarthFaultLevelPowerFactor) {
      return;
    }

    console.log('Called the "setFaultLevelPowerFactor" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(
      setFaultLevelPowerFactor({ typeOfFaultLevel: CommonConstants.Earth, faultLevelPowerFactor: powerFactor! })
    );
    this.updateFormating(CommonConstants.Earth, this.earthFaultLevelPowerFactorInputName);
  }

  onEarthFaultLevelZeEditing(model: NgModel): void {
    if (!this.earthFaultLevelsOptions?.ze) {
      return;
    }

    this.isValidEarthFaultLevelZe = isNumberValid(model.value, this.earthFaultLevelsOptions.ze);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelZe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelZeEditComplete(ze: number | null): void {
    console.log('Entered the "onEarthFaultLevelZeEditComplete" function');

    if (!this.isValidEarthFaultLevelZe) {
      return;
    }

    console.log('Called the "setFaultLevelZe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelZe({ typeOfFaultLevel: CommonConstants.Earth, faultLevelZe: ze! }));
    this.updateFormating(CommonConstants.Earth, this.earthFaultLevelZeInputName);
  }

  onEarthFaultLevelReEditing(model: NgModel): void {
    if (!this.earthFaultLevelsOptions?.re) {
      return;
    }

    this.isValidEarthFaultLevelRe = isNumberValid(model.value, this.earthFaultLevelsOptions.re);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelRe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelReEditComplete(re: number | null): void {
    console.log('Entered the "onEarthFaultLevelReEditComplete" function');

    if (!this.isValidEarthFaultLevelRe) {
      return;
    }

    console.log('Called the "setFaultLevelRe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelRe({ typeOfFaultLevel: CommonConstants.Earth, faultLevelRe: re! }));
    this.updateFormating(CommonConstants.Earth, this.earthFaultLevelReInputName);
  }

  onEarthFaultLevelXeEditing(model: NgModel): void {
    if (!this.earthFaultLevelsOptions?.xe) {
      return;
    }

    this.isValidEarthFaultLevelXe = isNumberValid(model.value, this.earthFaultLevelsOptions.xe);

    this.supplyFacade.updateFaultConditionsValidationErrors(
      this.isValidEarthFaultLevelXe,
      SupplyFaultLevelsComponent.validationGroup,
      model.name
    );

    this.updateIsValidEarthFaultLevels();
  }
  onEarthFaultLevelXeEditComplete(xe: number | null): void {
    console.log('Entered the "onEarthFaultLevelXeEditComplete" function');

    if (!this.isValidEarthFaultLevelXe) {
      return;
    }

    console.log('Called the "setFaultLevelXe" action');

    if (this.applyService.mouseOverApplyState) {
      this.applyService.applyAfterChangeState = true;
    }

    this.store.dispatch(setFaultLevelXe({ typeOfFaultLevel: CommonConstants.Earth, faultLevelXe: xe! }));
    this.updateFormating(CommonConstants.Earth, this.earthFaultLevelXeInputName);
  }

  showSystemNetworkType(): boolean {
    return (
      this.systemEarthingOptions !== undefined &&
      this.systemEarthingOptions !== null &&
      this.systemEarthingOptions.available
    );
  }

  onClickTN(): void {
    console.log('TN chip clicked');
    this.systemEarthing = SystemEarthing.Tn;
    this.store.dispatch(setSystemEarthing({ systemEarthing: this.systemEarthing! }));
  }

  onClickTT(): void {
    console.log('TT chip clicked');
    this.systemEarthing = SystemEarthing.Tt;
    this.store.dispatch(setSystemEarthing({ systemEarthing: this.systemEarthing! }));
  }

  //
  // region: Validation
  //

  validateFaultLevels(): void {
    this.validatePhaseFaultLevels();
    this.validateEarthFaultLevels();
  }

  validatePhaseFaultLevels(): void {
    if (this.phaseFaultLevels === null || this.phaseFaultLevelsOptions === undefined) {
      return;
    }

    this.isValidPhaseFaultLevelFaultCurrent = isNumberValid(
      this.phaseFaultLevels!.faultCurrent,
      this.phaseFaultLevelsOptions!.faultCurrent
    );
    this.isValidPhaseFaultLevelPowerFactor = isNumberValid(
      this.phaseFaultLevels!.powerFactor,
      this.phaseFaultLevelsOptions!.powerFactor
    );
    this.isValidPhaseFaultLevelZe = isNumberValid(this.phaseFaultLevels!.ze, this.phaseFaultLevelsOptions!.ze);
    this.isValidPhaseFaultLevelRe = isNumberValid(this.phaseFaultLevels!.re, this.phaseFaultLevelsOptions!.re);
    this.isValidPhaseFaultLevelXe = isNumberValid(this.phaseFaultLevels!.xe, this.phaseFaultLevelsOptions!.xe);
    this.updateIsValidPhaseFaultLevels();
  }

  validateEarthFaultLevels(): void {
    if (this.earthFaultLevels === null || this.earthFaultLevelsOptions === undefined) {
      return;
    }

    this.isValidEarthFaultLevelFaultCurrent = isNumberValid(
      this.earthFaultLevels!.faultCurrent,
      this.earthFaultLevelsOptions!.faultCurrent
    );
    this.isValidEarthFaultLevelPowerFactor = isNumberValid(
      this.earthFaultLevels!.powerFactor,
      this.earthFaultLevelsOptions!.powerFactor
    );
    this.isValidEarthFaultLevelZe = isNumberValid(this.earthFaultLevels!.ze, this.earthFaultLevelsOptions!.ze);
    this.isValidEarthFaultLevelRe = isNumberValid(this.earthFaultLevels!.re, this.earthFaultLevelsOptions!.re);
    this.isValidEarthFaultLevelXe = isNumberValid(this.earthFaultLevels!.xe, this.earthFaultLevelsOptions!.xe);
    this.updateIsValidEarthFaultLevels();
  }

  updateIsValidPhaseFaultLevels(): void {
    var IsValidPhaseFaultLevels =
      this.isValidPhaseFaultLevelFaultCurrent &&
      this.isValidPhaseFaultLevelPowerFactor &&
      this.isValidPhaseFaultLevelZe &&
      this.isValidPhaseFaultLevelRe &&
      this.isValidPhaseFaultLevelXe;

    // Update the isValidPhaseFaultLevels output
    this.isValidPhaseFaultLevels.emit(IsValidPhaseFaultLevels);
  }

  updateIsValidEarthFaultLevels(): void {
    var IsValidEarthFaultLevels =
      this.isValidEarthFaultLevelFaultCurrent &&
      this.isValidEarthFaultLevelPowerFactor &&
      this.isValidEarthFaultLevelZe &&
      this.isValidEarthFaultLevelRe &&
      this.isValidEarthFaultLevelXe;

    // Update the IsValidEarthFaultLevels output
    this.isValidEarthFaultLevels.emit(IsValidEarthFaultLevels);
  }

  getStringError(propertyName: string, numberOpts: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOpts);
  }

  enableProtectiveEquipotentialBonding(systemEarthing: SystemEarthing) {
    // System Earthing correspondence: Unspecified -> 0, Tn -> 1, Tt -> 2
    // The Protective Equipotential Bonding is enabled only when using the TT system earthing
    return SystemEarthing[systemEarthing] === 'Tt';
  }

  onUpdateProtectiveEquipotentialBonding(): void {
    console.log('Entered the onUpdateProtectiveEquipotentialBonding');

    console.log(
      'this.ttEarthingSettings!.protectiveEquipotentialBonding: ' +
        this.ttEarthingSettings!.protectiveEquipotentialBonding
    );

    console.log('Called the "setProtectiveEquipotentialBonding" action');
    this.store.dispatch(
      setProtectiveEquipotentialBonding({
        protectiveEquipotentialBonding: this.ttEarthingSettings!.protectiveEquipotentialBonding,
      })
    );
  }

  //
  // region: formating
  //

  initializeFormating(): void {
    // During the initialization of the component, the PhaseFaultLevelFaultCurrent is formated to the correct number of decimal places.
    // Case 1: If the value of the PhaseFaultLevelFaultCurrent was obtained during a calculation then the formating is needed.
    // Case 2: However, if the value of the PhaseFaultLevelFaultCurrent was set by the user, then the formating is not needed.
    // Currently we do not have a mechanism to determine if we are dealing with case 1 or 2, so we will always format the value to the correct number of decimal places.
    // TODO: We could add a flag in the state to determine if the value was calculated or set by the user as a future improvement.
    this.formatPhaseFaultLevelFaultCurrent = true;
    // Remark: same comments as above apply to the following properties.
    this.formatPhaseFaultLevelPowerFactor = true;
    this.formatPhaseFaultLevelZe = true;
    this.formatPhaseFaultLevelRe = true;
    this.formatPhaseFaultLevelXe = true;
    this.formatEarthFaultLevelFaultCurrent = true;
    this.formatEarthFaultLevelPowerFactor = true;
    this.formatEarthFaultLevelZe = true;
    this.formatEarthFaultLevelRe = true;
    this.formatEarthFaultLevelXe = true;
  }

  updateFormating(typeOfFaultLevel: string, modifiedFaultLevel: string): void {
    if (typeOfFaultLevel === CommonConstants.Phase) {
      this.formatPhaseFaultLevelFaultCurrent = true;
      this.formatPhaseFaultLevelPowerFactor = true;
      this.formatPhaseFaultLevelZe = true;
      this.formatPhaseFaultLevelRe = true;
      this.formatPhaseFaultLevelXe = true;

      switch (modifiedFaultLevel) {
        case this.phaseFaultLevelFaultCurrentInputName:
          this.formatPhaseFaultLevelFaultCurrent = false;
          break;
        case this.phaseFaultLevelPowerFactorInputName:
          this.formatPhaseFaultLevelPowerFactor = false;
          break;
        case this.phaseFaultLevelZeInputName:
          this.formatPhaseFaultLevelZe = false;
          break;
        case this.phaseFaultLevelReInputName:
          this.formatPhaseFaultLevelRe = false;
          break;
        case this.phaseFaultLevelXeInputName:
          this.formatPhaseFaultLevelXe = false;
          break;
      }
    } else if (typeOfFaultLevel === CommonConstants.Earth) {
      this.formatEarthFaultLevelFaultCurrent = true;
      this.formatEarthFaultLevelPowerFactor = true;
      this.formatEarthFaultLevelZe = true;
      this.formatEarthFaultLevelRe = true;
      this.formatEarthFaultLevelXe = true;

      switch (modifiedFaultLevel) {
        case this.earthFaultLevelFaultCurrentInputName:
          this.formatEarthFaultLevelFaultCurrent = false;
          break;
        case this.earthFaultLevelPowerFactorInputName:
          this.formatEarthFaultLevelPowerFactor = false;
          break;
        case this.earthFaultLevelZeInputName:
          this.formatEarthFaultLevelZe = false;
          break;
        case this.earthFaultLevelReInputName:
          this.formatEarthFaultLevelRe = false;
          break;
        case this.earthFaultLevelXeInputName:
          this.formatEarthFaultLevelXe = false;
          break;
      }
    }
  }
}
