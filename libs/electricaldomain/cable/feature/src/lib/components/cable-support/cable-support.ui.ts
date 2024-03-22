import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { NumberOptions, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { TranslocoDirective } from '@ngneat/transloco';

defineCustomElements()

@Component({
  selector: 'mep-cable-support-ui',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-support.ui.html',
  styleUrls: ['./cable-support.ui.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableSupportUi {

  noOfSupports$: Observable<number | undefined>;
  noOfSupportsOpts$: Observable<SelectionOptions<number> | undefined>;
  noInGroup$: Observable<number | undefined>;
  isNoOfSupportsValid: boolean;

  constructor(private cableFacade: CableFacade) {
    this.noOfSupports$ = cableFacade.groupedNoOfSupports$;
    this.noOfSupportsOpts$ = cableFacade.groupedNoOfSupportsOpts$;
    this.noInGroup$ = cableFacade.groupedNoInGroup$;
    this.isNoOfSupportsValid = true;
  }

  onUpdateNoOfSupports(event: MatSelectChange): void {
    this.cableFacade.updateNoOfSupports(event.value);
  }

  getNumberOfCircuitsPerSupport(noOfSupports: number, noInGroup: number, notApplicable: string): string {
    return noOfSupports > 0 ? Math.ceil(noInGroup / noOfSupports).toString() : notApplicable;
  }
}
