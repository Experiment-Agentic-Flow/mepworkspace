import { Component, OnInit, Input } from '@angular/core';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
})
export class HvacTakeoffComponent implements OnInit {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.hvacContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemAdded$.subscribe((e) => {
      const searchedItem = e.data as any;
      this.sharedTakeoffFacade.takeoffStarted(
        searchedItem.catalog,
        searchedItem.itemDescription,
        searchedItem.itemId,
        searchedItem.itemType,
        searchedItem.manufacturerName,
        searchedItem.measureType.toLowerCase()
      );
    });
  }
}
