import { Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { NumberOptions, SpacingOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { FormsModule, NgModel } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'mep-cable-grouped-spacing',
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-grouped-spacing.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-grouped-spacing.component.scss'],
})
export class CableGroupedSpacingComponent implements OnInit {
  static validationGroup = 'GroupedSpacing';

  readonly spacingInputName: string = 'spacing';

  spacing$: Observable<number | undefined>;
  spacingOpts$: Observable<SpacingOptions | undefined>;
  isSpacingValid: boolean;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.spacing$ = cableFacade.spacing$;
    this.spacingOpts$ = cableFacade.spacingOpts$;
    this.isSpacingValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  ngOnInit() {
    const spacingWithRangeOptions = this.cableFacade.spacingWithRangeOptionsSignal();

    if (spacingWithRangeOptions.options) {
      const isValid = this.checkIfSpacingValid(spacingWithRangeOptions.value, spacingWithRangeOptions.options);

      this.cableFacade.updateGroupingValidationErrors(
        isValid,
        CableGroupedSpacingComponent.validationGroup,
        this.spacingInputName
      );
    }
  }

  checkIfSpacingValid(spacing: number | null, opts: NumberOptions): boolean {
    this.isSpacingValid = isNumberValid(spacing, opts);
    return this.isSpacingValid;
  }

  onSpacingEditing(model: NgModel, opts: NumberOptions): void {
    const isValid = this.checkIfSpacingValid(model.value, opts);

    this.cableFacade.updateGroupingValidationErrors(isValid, CableGroupedSpacingComponent.validationGroup, model.name);
  }

  onSpacingEditComplete(spacing: number | null, opts: NumberOptions): void {
    const isValid = this.checkIfSpacingValid(spacing, opts);

    if (spacing !== null && isValid) {
      this.cableFacade.updateSpacing(spacing);
    }
  }

  onUpdateSpacingDropDown(event: MatSelectChange) {
    this.cableFacade.updateSpacing(event.value);
  }
}
