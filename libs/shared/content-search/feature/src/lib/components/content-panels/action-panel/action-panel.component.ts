import { Component, EventEmitter, Output, Input, OnInit } from '@angular/core';
import { ContentSearchFacade, ContentSearchProvider, ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { map, take } from 'rxjs/operators';
import { ActionsOptions } from './action-panel-options';
import { ContentSearchEventKeys } from '../../../models/content-search-event-keys';
import { EMPTY, of } from 'rxjs';
@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss']
})
export class ActionPanelComponent {
  showAddSearchItemButton$;
  @Input() actionOptions: ActionsOptions;
  @Output() actionClicked = new EventEmitter<any>()

  constructor(private contentSearchFacade: ContentSearchFacade) { 
    this.showAddSearchItemButton$ = contentSearchFacade.selectedSearchResults$.pipe(
      map(selected => selected.length === 1)
    );  
  }

  addSearchItemClicked() {
    this.contentSearchFacade.selectedSearchResults$.pipe(
      take(1),
      map(results => results[0])
    )
    .subscribe(selectedResult => {
      this.actionClicked.emit({ actionKey: ContentSearchEventKeys.actions.addSearchItem, data: selectedResult});
    });
  }

  createNewItemClicked() {
    this.actionClicked.emit({ actionKey: ContentSearchEventKeys.actions.createNewItem});
  }
}
