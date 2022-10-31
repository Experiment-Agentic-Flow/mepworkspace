import { Component, EventEmitter, Output, Input } from '@angular/core';
import { SearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { map } from 'rxjs/operators';
import { ActionsOptions } from './action-panel.options';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss']
})
export class ActionPanelComponent {
  @Input() options: ActionsOptions = new ActionsOptions();

  @Output() addItem = new EventEmitter<any>();
  @Output() createItem = new EventEmitter<any>();

  enableAddSearchItemButton$;

  constructor(private searchFacade: SearchFacade) {
    this.enableAddSearchItemButton$ = searchFacade.selectedSearchResults$.pipe(
      map(selected => selected.length === 1)
    );
  }

  addSearchItemClicked() {
    this.addItem.emit();
  }

  createNewItemClicked() {
    this.createItem.emit();
  }
}
