import { Component, inject, OnInit } from '@angular/core';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
  standalone: false,
})
export class HvacTakeoffComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  isTakeoffPanelVisible = false;
  private coreTakeoffFacade = inject(CoreTakeoffFacade);

  constructor(
    private stateService: TakeoffHvacFeatureStateServiceInterface,
    private hvacTakeoffFacade: HvacTakeoffFacade
  ) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit() {
    this.providerConfigs$ = this.stateService.hvacContentProviders$.pipe(
      map((providers) => providers.map((p) => p.contentSearchConfig)),
      take(1)
    );
  }

  onTakeoffClicked(e: { providerKey: string; item: any }) {
    this.hvacTakeoffFacade.contentSelected(e.providerKey, e.item.id);
    this.isTakeoffPanelVisible = true;
  }
}
