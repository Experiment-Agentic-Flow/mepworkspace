import { Component, EventEmitter, Output, Input, OnDestroy, OnInit } from '@angular/core';
import { SearchFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { map, withLatestFrom, takeUntil } from 'rxjs/operators';
import { ActionsOptions } from './action-panel.options';
import { ContentSearchEventKeys } from '../../../models/events/content-search-event-keys';
import { StateService } from '../../../application-services/state.service';
import { combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss'],
})
export class ActionPanelComponent implements OnInit, OnDestroy {
  @Input() options: ActionsOptions = new ActionsOptions();
  @Output() actionClicked = new EventEmitter<any>();
  private unsubscribe$ = new Subject();
  enableAddSearchItemButton$;
  selectedResults;
  selectedProvider;

  constructor(
    private searchFacade: SearchFacade,
    private searchProviderFacade: SearchProviderFacade,
    private stateService: StateService
  ) {
    this.enableAddSearchItemButton$ = searchFacade.selectedSearchResults$.pipe(
      map((selected) => selected.length === 1)
    );
  }

  ngOnInit(): void {
    combineLatest([this.searchFacade.selectedSearchResults$, this.searchProviderFacade.selectedSearchProvider$])
      .pipe(withLatestFrom(this.stateService.selectedLineItem$), takeUntil(this.unsubscribe$))
      .subscribe(([[selectedResults, selectedProvider], selectedLineItem]) => {
        this.selectedResults = selectedResults;
        this.selectedProvider = selectedProvider;
        if (selectedLineItem && this.selectedResults[0]) {
          this.actionClicked.emit({
            actionKey: ContentSearchEventKeys.actions.addSearchItem,
            args: { providerKey: this.selectedProvider.key, data: this.selectedResults[0] },
          });
        }
      });
  }

  addSearchItemClicked() {
    this.actionClicked.emit({
      actionKey: ContentSearchEventKeys.actions.addSearchItem,
      args: { providerKey: this.selectedProvider.key, data: this.selectedResults[0] },
    });
  }

  createNewItemClicked() {
    this.actionClicked.emit({ actionKey: ContentSearchEventKeys.actions.createNewItem });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
