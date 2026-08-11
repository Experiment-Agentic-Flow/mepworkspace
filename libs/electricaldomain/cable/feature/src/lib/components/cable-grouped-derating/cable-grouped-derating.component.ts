import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgModel } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { TranslocoDirective } from '@jsverse/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

defineCustomElements();

@Component({
  selector: 'mep-cable-grouped-derating',
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cable-grouped-derating.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-grouped-derating.component.scss'],
})
export class CableGroupedDeratingComponent implements OnInit {
  static validationGroup = 'GroupedDerating';

  readonly cgInputName: string = 'cg';

  overrideCg$: Observable<number | undefined>;
  overrideCgOpts$: Observable<NumberOptions | undefined>;
  shouldOverrideCg$: Observable<boolean | undefined>;
  shouldOverrideCgOpts$: Observable<BooleanOptions | undefined>;
  calculatedCg$: Observable<number | null | undefined>;

  overrideCg: number | null = null;
  stateOverrideCg: number | null = null;

  isOverrideCgValid: boolean;

  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.calculatedCg$ = cableFacade.calculatedCg$;
    this.overrideCg$ = cableFacade.overrideCg$;
    this.overrideCgOpts$ = cableFacade.overrideCgOpts$;
    this.shouldOverrideCg$ = cableFacade.shouldOverrideCg$;
    this.shouldOverrideCgOpts$ = cableFacade.shouldOverrideCgOpts$;
    this.isOverrideCgValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;

    cableFacade.overrideCg$.pipe(takeUntilDestroyed()).subscribe((ocg) => {
      this.stateOverrideCg = ocg ?? null;
      this.overrideCg = this.stateOverrideCg;
    });
  }

  ngOnInit() {
    this.cableFacade.updateGroupingValidationErrors(
      true,
      CableGroupedDeratingComponent.validationGroup,
      this.cgInputName
    );
  }

  onUpdateShouldOverrideCg(shouldOverrideCg: boolean) {
    this.cableFacade.updateShouldOverrideCg(shouldOverrideCg);

    if (!shouldOverrideCg) {
      this.overrideCg = this.stateOverrideCg;

      this.cableFacade.updateGroupingValidationErrors(
        true,
        CableGroupedDeratingComponent.validationGroup,
        this.cgInputName
      );
    }
  }

  checkIfCgValid(cg: number | null, opts: NumberOptions): boolean {
    this.isOverrideCgValid = isNumberValid(cg, opts);
    return this.isOverrideCgValid;
  }

  onOverrideCgEditing(model: NgModel, opts: NumberOptions): void {
    const isValid = this.checkIfCgValid(model.value, opts);

    this.cableFacade.updateGroupingValidationErrors(isValid, CableGroupedDeratingComponent.validationGroup, model.name);
  }

  onOverrideCgEditComplete(overrideCg: number | null, opts: NumberOptions): void {
    const isValid = this.checkIfCgValid(overrideCg, opts);

    if (overrideCg !== null && isValid) {
      this.cableFacade.updateOverrideCg(overrideCg);
    }
  }
}
