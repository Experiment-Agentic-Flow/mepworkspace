import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { TranslocoDirective } from '@ngneat/transloco';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { BooleanOptions, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';

defineCustomElements();

@Component({
  selector: 'mep-cable-grouped-derating',
  standalone: true,
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, TranslocoDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cable-grouped-derating.component.html',
  styleUrls: ['./cable-grouped-derating.component.scss'],
})
export class CableGroupedDeratingComponent {

  overrideCg$: Observable<number | undefined>;
  overrideCgOpts$: Observable<NumberOptions | undefined>;
  shouldOverrideCg$: Observable<boolean | undefined>;
  shouldOverrideCgOpts$: Observable<BooleanOptions | undefined>;
  calculatedCg$: Observable<number | null | undefined>;
  isOverrideCgValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.calculatedCg$ = cableFacade.calculatedCg$;
    this.overrideCg$ = cableFacade.overrideCg$;
    this.overrideCgOpts$ = cableFacade.overrideCgOpts$;
    this.shouldOverrideCg$ = cableFacade.shouldOverrideCg$;
    this.shouldOverrideCgOpts$ = cableFacade.shouldOverrideCgOpts$;
    this.isOverrideCgValid = true;
  }

  onUpdateShouldOverrideCg(updatedValue: boolean) {
    this.cableFacade.updateShouldOverrideCg(updatedValue);
  }

  checkIfCgValid(cg: string, opts: NumberOptions) : boolean {
    this.isOverrideCgValid = isNumberValid(Number(cg), opts);
    return this.isOverrideCgValid;
  }

  checkApplyBtnStatus() : void {
    this.cableFacade.updateApplyEnable( this.isOverrideCgValid );
  }

  onUpdateOverrideCg(overrideCaValue: string): void {
    if (this.isOverrideCgValid) {
      this.cableFacade.updateOverrideCg(Number(overrideCaValue));
    }
  }

}
