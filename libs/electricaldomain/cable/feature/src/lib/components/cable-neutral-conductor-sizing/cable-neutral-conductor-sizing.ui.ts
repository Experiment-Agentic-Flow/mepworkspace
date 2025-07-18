import { Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableFacade, CableNeutral, NeutralSizeConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslocoDirective } from '@ngneat/transloco';
import { FormatDecimalNumberWithUnitPipe } from '../../../../../../common/pipes/format-decimal-number-with-unit.pipe';

@Component({
    selector: 'mep-cable-neutral-conductor-sizing-ui',
    imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule, MatSelectModule, TranslocoDirective, FormatDecimalNumberWithUnitPipe],
    templateUrl: './cable-neutral-conductor-sizing.ui.html',
    styleUrls: ['./cable-neutral-conductor-sizing.ui.scss']
})
export class CableNeutralConductorSizingUi {

  neutralSizeConductor$: Observable<CableNeutral | undefined>;
  neutralSizeConductorOpts$: Observable<NeutralSizeConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade) {
    this.neutralSizeConductorOpts$ = cableFacade.fetchedCableNeutralSettingOptions$
    this.neutralSizeConductor$ = cableFacade.neutralSizeSetting$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateReducedNeutral(event: MatSelectChange) {
    console.log(event);
    this.cableFacade.reducedNeutralMethodUpdated(event.value);
  }

  onUpdateReducedNeutralSize(event: MatSelectChange) {
    console.log(event);
    this.cableFacade.reducedNeutralSizeUpdated(event.value);
  }
}
