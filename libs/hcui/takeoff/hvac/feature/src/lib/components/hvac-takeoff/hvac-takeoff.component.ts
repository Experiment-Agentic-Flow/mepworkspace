import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, of } from 'rxjs';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HvacTakeoffComponent implements OnInit {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  isTakeoffPanelVisible = false;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(private hvacTakeoffFacade: HvacTakeoffFacade) {
    this.coreTakeoffApi.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });
  }

  ngOnInit() {
    this.providerConfigs$ = of([]);
  }

  onTakeoffClicked(e: { providerKey: string; item: any }) {
    this.hvacTakeoffFacade.contentSelected(e.providerKey, e.item.id);
    this.isTakeoffPanelVisible = true;
  }
}
