import { Component, EventEmitter, Output, Input } from '@angular/core';
import { SearchFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { ActionsOptions } from './action-panel.options';
import { ContentSearchEventKeys } from '../../../models/events/content-search-event-keys';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss']
})
export class ActionPanelComponent {
  @Input() options: ActionsOptions = new ActionsOptions();
  @Output() actionClicked = new EventEmitter<any>();
  enableAddSearchItemButton$;
  
  constructor(private searchFacade: SearchFacade, private searchProviderFacade: SearchProviderFacade) {
    this.enableAddSearchItemButton$ = searchFacade.selectedSearchResults$.pipe(
      map(selected => selected.length === 1)
    );
  }

  addSearchItemClicked() {
    this.searchFacade.selectedSearchResults$
      .pipe(
        withLatestFrom(this.searchProviderFacade.selectedSearchProvider$),
        take(1)
      )
      .subscribe(([selectedResults, selectedProvider]) => {
        this.actionClicked.emit({
          actionKey: ContentSearchEventKeys.actions.addSearchItem,
          args: { providerKey: selectedProvider.key, data: selectedResults[0] }
        });
      });
  }

  createNewItemClicked() {
    this.actionClicked.emit({ actionKey: ContentSearchEventKeys.actions.createNewItem });
  }
}
