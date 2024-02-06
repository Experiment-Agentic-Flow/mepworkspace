import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-load-voltage-drop-limit',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
  ],
  templateUrl: './load-voltage-drop-limit.component.html',
  styleUrls: ['./load-voltage-drop-limit.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadVoltageDropLimitComponent implements OnInit {
  voltageDrop$: Observable<VoltageDrop | undefined>;
  voltageDropOptions$: Observable<VoltageDropOptions | undefined>;

  constructor(private loadFacade: LoadFacade) {
    this.voltageDrop$ = loadFacade.voltageDrop$;
    this.voltageDropOptions$ = loadFacade.voltageDropOptions$;
  }

  ngOnInit(): void { }

  //
  // "Show" region
  //

  showVoltageDrop(opts: VoltageDropOptions | null | undefined): boolean {
    return opts !== undefined && opts !== null &&
      opts.useGlobalLimit !== undefined && opts.useGlobalLimit.available &&
      opts.limitPercentage !== undefined;
  }

  showLimitPercentage(limitPercentageOpts: NumberOptions): boolean {
    return limitPercentageOpts.available;
  }

  //
  // "Voltage Drop Limit type" region
  //

  onClickApplyGlobalLimit(): void {
    console.log("Apply Global Limit chip clicked");

    this.loadFacade.updateUseGlobalLimit(true);
  }

  onClickDefineSpecificLimit(): void {
    console.log("Define Specific Limit chip clicked");

    this.loadFacade.updateUseGlobalLimit(false);
  }

  isApplyGlobalLimit(useGlobalLimit: boolean): boolean {
    return useGlobalLimit;
  }

  isDefineSpecificLimit(useGlobalLimit: boolean): boolean {
    return !useGlobalLimit;
  }

  //
  // "Limit Percentage" region
  //

  uiLimitPercentage(limitPercentage: number, decimalPlaces: number): number {
    var uiLimitPercentage = decimalPlaceFormatter(limitPercentage, decimalPlaces);
    //console.log("Entered the \"uiLimitPercentage\" function, uiLimitPercentage is: " + uiLimitPercentage);

    return uiLimitPercentage;
  }

  onUpdateLimitPercentage(event: Event, limitPercentageOpts: NumberOptions): void {
    //console.log("Entered the \"onUpdateLimitPercentage\" function");

    //console.log("event: " + event);
    var limitPercentage = (event.target as HTMLInputElement).valueAsNumber;
    //console.log("event Limit Percentage value: " + limitPercentage);
    var uiLimitPercentage = this.uiLimitPercentage(limitPercentage, limitPercentageOpts.decimalPlaces);

    // We manually set the Limit Percentage HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiLimitPercentage" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = uiLimitPercentage;

    var isValidLimitPercentage = this.isValidLimitPercentage(uiLimitPercentage, limitPercentageOpts);

    if (isValidLimitPercentage) {
      this.loadFacade.updateLimitPercentage(uiLimitPercentage);
    }
  }

  isValidLimitPercentage(limitPercentage: number, limitPercentageOpts: NumberOptions): boolean {
    //console.log("Entered the \"isValidLimitPercentage\" function, limitPercentage is: " + limitPercentage);
    return isNumberValid(limitPercentage, limitPercentageOpts, true);
  }

  //
  // "Strings" region
  //

  getStringVoltageDropLimit(): string {
    // en string
    return "Voltage Drop Limit";

    // nl string
    //return "Grenswaarde spanningsverlies";
  }

  getStringApplyGlobalLimit(): string {
    // en string
    return "Apply Global Limit";

    // nl string
    //return "Grenswaarden van voeding toepassen";
  }

  getStringDefineSpecificLimit(): string {
    // en string
    return "Define Specific Limit";

    // nl string
    //return "Specifieke grenswaarde definiëren";
  }

  getStringVoltageDropLimitPercentage(): string {
    return this.getStringVoltageDropLimit() + " (%)";
  }

  getStringLimitPercentageError(limitPercentageOpts: NumberOptions): string {
    return numberValidationErrorShort(this.getStringVoltageDropLimitPercentage(), limitPercentageOpts);
  }
}