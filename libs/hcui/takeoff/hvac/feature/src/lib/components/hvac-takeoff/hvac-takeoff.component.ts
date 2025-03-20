import { Component, OnInit } from '@angular/core';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
  standalone: false
})
export class HvacTakeoffComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private stateService: TakeoffHvacFeatureStateServiceInterface, private hvacTakeoffFacade: HvacTakeoffFacade) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.hvacContentProviders$.pipe(
      map((providers) => providers.map((p) => p.contentSearchConfig)),
      take(1)
    );
  }

  onTakeoffClicked(e: { providerKey: string; item: any }) {
    this.hvacTakeoffFacade.contentSelected(e.providerKey, e.item.id);
  }
}
