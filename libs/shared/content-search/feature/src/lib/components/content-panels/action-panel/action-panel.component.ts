import { Component, EventEmitter, Output, Input, OnInit } from '@angular/core';
import {
  ContentSearchFacade,
  ContentSearchAdapter,
  ContentProviderFacade
} from '@hcworkspace/shared/content-search/data-access';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { ActionsOptions } from './action-panel-options';
import { ContentSearchEventKeys } from '../../../models/content-search-event-keys';
@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss']
})
export class ActionPanelComponent {
  showAddSearchItemButton$;
  @Input() actionOptions: ActionsOptions;
  @Output() actionClicked = new EventEmitter<any>();

  constructor(private contentSearchFacade: ContentSearchFacade, private contentProviderFacade: ContentProviderFacade) {
    this.showAddSearchItemButton$ = contentSearchFacade.selectedSearchResults$.pipe(
      map(selected => selected.length === 1)
    );
  }

  addSearchItemClicked() {
    this.contentSearchFacade.selectedSearchResults$
      .pipe(
        withLatestFrom(this.contentProviderFacade.selectedContentProvider$),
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
