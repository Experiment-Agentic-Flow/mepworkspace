import { Component, inject, signal, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CableFacade,
  CableSize,
  CableSizeOptions,
  CableSizeSelectionOption,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { OverrideButtonsComponent } from '@hcworkspace/electricaldomain/common/components/override-buttons';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Component({
  selector: 'mep-cable-size-rating-ui',
  imports: [CommonModule, FormsModule, OverrideButtonsComponent, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-size-rating.ui.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-size-rating.ui.scss'],
})
export class CableSizeRatingUi {
  size$: Observable<CableSize | undefined>;
  sizeOptions$: Observable<CableSizeOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;
  currentStateSizeIdSignal = signal<number | undefined>(undefined);

  private lastOptionKey: string | null = null;
  private sizeOptionMap: Map<number, CableSizeSelectionOption> = new Map();
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);

  constructor() {
    this.size$ = this.cableFacade.size$;
    this.sizeOptions$ = this.cableFacade.fetchedSizeOptions$;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
    this.currentStateSizeIdSignal.set(this.cableFacade.sizeIdSignal());
  }

  onUpdateAuto(isAuto: boolean): void {
    this.cableFacade.updateSizeIsAuto(!isAuto);
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, {
      ComponentId: this.cableFacade.cableIdSignal(),
      IsSizingManual: isAuto,
    });
  }

  onUpdateSizeId(
    event: MatSelectChange<number>,
    setting: CableSize | undefined,
    opts: CableSizeOptions | undefined
  ): void {
    if (!setting || !opts) {
      return;
    }
    if (setting.isAuto) {
      return;
    }
    this.updateSizeOptionMap(opts);

    const currentStateSizeId = this.currentStateSizeIdSignal();
    const userSelectedOption = this.sizeOptionMap.get(event.value);
    const currentStateOption =
      currentStateSizeId !== undefined ? this.sizeOptionMap.get(currentStateSizeId) : undefined;

    if (userSelectedOption && currentStateOption && event.value !== currentStateSizeId) {
      this.aptrinsicService.aptrinsicTrack(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: this.cableFacade.cableIdSignal(),
        NewRating: userSelectedOption.rating + ` A`,
        NewSize: userSelectedOption.size + ` mm²`,
        OldRating: currentStateOption.rating + ` A`,
        OldSize: currentStateOption.size + ` mm²`,
      });
      this.cableFacade.updateSizeId(event.value);
      this.currentStateSizeIdSignal.set(event.value);
    }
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
    const matchedOption = opts.id.availableOptions.find((opt) => opt.size === opts.calculatedPhaseSize);
    return matchedOption?.value ?? opts.id.availableOptions[0]?.value ?? setting.id;
  }

  private updateSizeOptionMap(opts: CableSizeOptions) {
    const key = JSON.stringify(opts.id.availableOptions.map((option) => option.value));
    if (this.lastOptionKey !== key) {
      this.sizeOptionMap.clear();
      for (const option of opts.id.availableOptions) {
        this.sizeOptionMap.set(option.value, option);
      }
      this.lastOptionKey = key;
    }
  }
}
