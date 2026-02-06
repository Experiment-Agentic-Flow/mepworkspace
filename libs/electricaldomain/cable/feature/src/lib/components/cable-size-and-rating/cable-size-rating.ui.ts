import { Component, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade, CableSize, CableSizeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EVENT_CABLE_SIZE_AND_RATING_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Component({
    selector: 'mep-cable-size-rating-ui',
    imports: [CommonModule, FormsModule, OverrideButtonsComponent, MatSelectModule, TranslocoDirective],
    templateUrl: './cable-size-rating.ui.html',
    styleUrls: ['./cable-size-rating.ui.scss']
})
export class CableSizeRatingUi {

  size$: Observable<CableSize | undefined>;
  sizeOptions$: Observable<CableSizeOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);

  constructor(private cableFacade: CableFacade) {
    this.size$ = cableFacade.size$;
    this.sizeOptions$ = cableFacade.fetchedSizeOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateAuto(isAuto: boolean): void {
    console.log('Cable Size Auto Toggled:', isAuto);
    this.aptrinsicService.aptrinsicTrack(EVENT_CABLE_SIZE_AND_RATING_TOGGLED, { isAuto: isAuto });
    this.cableFacade.updateSizeIsAuto(!isAuto);
  }

  onUpdateSizeId(event: MatSelectChange) {
    this.cableFacade.updateSizeId(event.value);
  }
  
  getDisplayedSelectedSizeId(setting: CableSize | undefined, opts: CableSizeOptions | undefined): number {
    if (!setting || !opts) {
      return -1;
    }
    if (!setting.isAuto) {
      return setting.id;
    }
    if (opts.calculatedPhaseSize == null && opts.id.availableOptions.length > 0) {
      return opts.id.availableOptions[0].value;
    }
    const matchedOption = opts.id.availableOptions.find(opt => opt.size === opts.calculatedPhaseSize);
    return matchedOption?.value ?? opts.id.availableOptions[0]?.value ?? setting.id;
  }
}
