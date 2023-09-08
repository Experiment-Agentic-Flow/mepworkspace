import { Component, Inject, OnInit } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();
  unsubscribe$ = new Subject();
  private translationScope: ProviderScope | undefined;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    this.translationScope = scopes.find((x) => x.scope === featureScopeName);
  }

  ngOnInit() {
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.contentSearchOptions.searchResults.enableMultiSelect = true;

    this.translocoService.selectTranslate('search.addButton', {}, this.translationScope)
      .pipe(take(1)).subscribe((translation) => {
        this.contentSearchOptions.actions.addSearchItem.text = translation
    })

    this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      console.log(providers)
      this.contentSearchOptions.providers = providers;
    });
  }
}
