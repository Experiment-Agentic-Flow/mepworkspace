import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { getNumberOfCircuitsPerSupport, SelectionOptions } from '@hcworkspace/electricaldomain/common/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { Observable } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-cable-support-ui',
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-support.ui.html',
  styleUrls: ['./cable-support.ui.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableSupportUi {
  noOfSupports$: Observable<number | undefined>;
  noOfSupportsOpts$: Observable<SelectionOptions<number> | undefined>;
  noInGroup$: Observable<number | undefined>;
  isNoOfSupportsValid: boolean;
  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private cableFacade: CableFacade,
    private tlService: TranslocoService
  ) {
    this.noOfSupports$ = cableFacade.groupedNoOfSupports$;
    this.noOfSupportsOpts$ = cableFacade.groupedNoOfSupportsOpts$;
    this.noInGroup$ = cableFacade.groupedNoInGroup$;
    this.isNoOfSupportsValid = true;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateNoOfSupports(event: MatSelectChange): void {
    this.cableFacade.updateNoOfSupports(event.value);
  }

  getNumberOfCircuitsPerSupport(noOfSupports: number, noInGroup: number): string {
    return getNumberOfCircuitsPerSupport(
      noOfSupports,
      noInGroup,
      this.tlService.translate('cable.grouping.notApplicable')
    );
  }
}
