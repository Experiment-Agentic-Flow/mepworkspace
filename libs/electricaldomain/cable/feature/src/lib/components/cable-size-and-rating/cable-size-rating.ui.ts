import { Component, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, CableSize, CableSizeOptions, CableSizeSelectionOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { CalculationStatusIndicatorComponent } from "../calculation-status-indicator/calculation-status-indicator.component";
import { CalculationStatus } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

@Component({
    selector: 'mep-cable-size-rating-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, MatSelectModule, TranslocoDirective, CalculationStatusIndicatorComponent],
    templateUrl: './cable-size-rating.ui.html',
    styleUrls: ['./cable-size-rating.ui.scss']
})
export class CableSizeRatingUi {

  size$: Observable<CableSize | undefined>;
  sizeOptions$: Observable<CableSizeOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;
  calculationStatus$: Observable<CalculationStatus>;

  constructor(private cableFacade: CableFacade) {
    this.size$ = cableFacade.size$;
    this.sizeOptions$ = cableFacade.fetchedSizeOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.calculationStatus$ = cableFacade.calculationStatus$;
  }

  onUpdateAuto(isAuto: boolean): void {
    this.cableFacade.updateSizeIsAuto(!isAuto);
  }

  onUpdateSizeId(event: MatSelectChange) {
    this.cableFacade.updateSizeId(event.value);
  }
  
  getDisplayedSelectedSizeId(setting: CableSize | undefined, opts: CableSizeOptions | undefined): number {
    if (!setting || !opts) {
      return -1;
    }
    if (setting.isAuto && opts.calculatedPhaseSize != undefined && opts.calculatedPhaseSize != null) {
      const matchedAutoSizeOption = opts.id.availableOptions.find((opt) => opt.size === opts.calculatedPhaseSize);
      return matchedAutoSizeOption?.value ?? setting.id;
    }
    return setting.id;
  }

}
