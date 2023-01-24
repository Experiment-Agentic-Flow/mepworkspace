import { Component, Input, OnInit } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff.component.html',
  styleUrls: ['./library-takeoff.component.scss'],
})
export class LibraryTakeoffComponent implements OnInit {
  @Input() panelHeight = 'calc(100vh - 86px)';

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.searchProviderConfigs$
      .pipe(take(1))
      .subscribe((configs) => (this.contentSearchOptions.providers = configs));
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
