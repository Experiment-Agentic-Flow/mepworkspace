import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff.component.html',
  styleUrls: ['./library-takeoff.component.scss'],
})
export class LibraryTakeoffComponent implements OnInit {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';

  @Output() takeoffCancelled = new EventEmitter<void>();

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === featureScopeName);
    this.translocoService
      .selectTranslate('takeoff.addTakeoffButton', {}, featureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.contentSearchOptions.actions.addSearchItem.text = translation));
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.searchProviderConfigs$.pipe(take(1)).subscribe((configs) => {
      this.contentSearchOptions.providers = configs;
    });
  }

  onCancelClicked() {
    this.takeoffCancelled.emit();
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemAdded$.subscribe((e) => {
      const searchedItem = e.data as any;
      this.sharedTakeoffFacade.takeoffContentSelected(
        searchedItem.catalog,
        searchedItem.itemDescription,
        searchedItem.itemId
      );
    });
  }
}
