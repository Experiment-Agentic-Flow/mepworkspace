import { CommonModule } from '@angular/common';
import { Component, inject, signal, Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CableFacade, CableNeutral, NeutralSizeConductorOptions, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { NumberWithUnitsPipe } from '../../../../../../common/pipes/numberWithUnits.pipe';
import { SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_METHOD_SELECTED, EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Component({
    selector: 'mep-cable-neutral-conductor-sizing-ui',
    imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule, MatSelectModule, TranslocoDirective, NumberWithUnitsPipe],
    templateUrl: './cable-neutral-conductor-sizing.ui.html',
    styleUrls: ['./cable-neutral-conductor-sizing.ui.scss']
})
export class CableNeutralConductorSizingUi {

  neutralSizeConductor$: Observable<CableNeutral | undefined>;
  neutralSizeConductorOpts$: Observable<NeutralSizeConductorOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;
  currentStateNeutralSizeSignal = signal<number | undefined>(undefined);

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);
  private lastOptionKey: string | null = null;
  private reducedNeutralSizeOptionMap: Map<number, SelectionOption<number>> = new Map();

  constructor() {
    this.neutralSizeConductorOpts$ = this.cableFacade.fetchedCableNeutralSettingOptions$
    this.neutralSizeConductor$ = this.cableFacade.neutralSizeSetting$;
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
    this.currentStateNeutralSizeSignal.set(this.cableFacade.neutralCableSizeIdSignal());
  }

  onUpdateReducedNeutral(event: MatSelectChange<ReducedNeutral>) {
    console.log(event);
    if (event.value === ReducedNeutral.Auto || event.value === ReducedNeutral.Double) {
      this.aptrinsicService.aptrinsicTrack(EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_METHOD_SELECTED, {
        ComponentId: this.cableFacade.cableIdSignal(),
        NewNeutralSize: '',
        OldNeutralSize: '',
        NeutralSizeMethod: ReducedNeutral[event.value],
      });
    }
    this.cableFacade.reducedNeutralMethodUpdated(event.value);
  }

  onUpdateReducedNeutralSize(event: MatSelectChange<number>, setting: CableNeutral | undefined, opts: NeutralSizeConductorOptions | undefined) {

    if (!setting || !opts) {
      return;
    }
    if (setting.reducedNeutral === ReducedNeutral.Manual) {
      
      // Optimize lookup using a Map for O(1) access
      // The map is updated only when options change, to avoid rebuilding it on every user selection
      this.updateReducedNeutralSizeOptionMap(opts);

      const currentStateNeutralSizeId = this.currentStateNeutralSizeSignal();
      const userSelectedOption = this.reducedNeutralSizeOptionMap.get(event.value);
      const currentStateOption = currentStateNeutralSizeId !== undefined
        ? this.reducedNeutralSizeOptionMap.get(currentStateNeutralSizeId)
        : undefined;

      if (userSelectedOption && currentStateOption && event.value !== currentStateNeutralSizeId) {
        this.aptrinsicService.aptrinsicTrack(EVENT_ED_NEUTRAL_CONDUCTOR_SIZE_SELECTED, {
          ComponentId: this.cableFacade.cableIdSignal(),
          NewNeutralSize: userSelectedOption.displayValue,
          OldNeutralSize: currentStateOption.displayValue,
          NeutralSizeMethod: 'Manual',
        });
        this.cableFacade.reducedNeutralSizeUpdated(event.value);
        this.currentStateNeutralSizeSignal.set(event.value);
      }
    }
  }
  
  getDisplayedSelectedSizeId(setting: CableNeutral | undefined, opts: NeutralSizeConductorOptions | undefined): number {
    if (!setting || !opts) {
      return -1;
    }
    if ((setting.reducedNeutral === ReducedNeutral.Auto || setting.reducedNeutral === ReducedNeutral.Double) && opts.calculatedNeutralSize != null) {
      const matchedSizeOption = opts.reducedNeutralSizeId.availableOptions.find((opt) => {
        const numberPart = Number(opt.displayValue.replace(/[^\d.]/g, ''));
        return numberPart === opts.calculatedNeutralSize;
      });
      return matchedSizeOption?.value ?? setting.reducedNeutralSizeId;
    }
    return setting.reducedNeutralSizeId;
  }
  
  /*
  The options for reduced neutral size can change based on the user's actions(e.g - a change in the installation method ), so we need to ensure the map is updated accordingly. 
  A key is generated based on the available options to determine if the map needs to be rebuilt. 
  In this way, it's avoided unnecessary processing on every user selection while ensuring the map is always up-to-date when the options change.
  e.g - Installation method - In conduit in a thermally insulated wall (key - [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16])
      - Installation method - In conduit on a wooden/masonry wall (key - [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19])
  */
  private updateReducedNeutralSizeOptionMap(opts: NeutralSizeConductorOptions ) {
    const key = JSON.stringify(opts.reducedNeutralSizeId.availableOptions.map(option => option.value));
    if (this.lastOptionKey !== key) {
      this.reducedNeutralSizeOptionMap.clear();
      for (const option of opts.reducedNeutralSizeId.availableOptions) {
        this.reducedNeutralSizeOptionMap.set(option.value, option);
      }
      this.lastOptionKey = key;
    }
  }
}
