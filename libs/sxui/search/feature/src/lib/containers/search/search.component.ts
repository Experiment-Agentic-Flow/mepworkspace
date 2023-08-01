import { Component, Inject, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject();
  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('search.addButton');

    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers;
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.subscribe((e) => {
      // TODO verify correct usage
      // this.libraryTakeoffFacade.takeoffContentSelected(e.providerKey, e.data[0].id);
    });
  }

}
