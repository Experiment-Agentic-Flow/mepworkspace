import { Component, OnInit, EventEmitter, Output, Input } from '@angular/core';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';
import { map, withLatestFrom, take } from 'rxjs/operators';
import { ActionsOptions } from './action-panel-options';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss']
})
export class ActionPanelComponent implements OnInit {
  showAddSearchItemButton$;
  @Input() actionOptions: ActionsOptions;
  @Output() actionClicked = new EventEmitter<any>()

  constructor(private contentSearchFacade: ContentSearchFacade) { 
    this.showAddSearchItemButton$ = contentSearchFacade.selectedSearchResults$.pipe(
      map(selected => selected.length === 1)
    );
  }

  ngOnInit() {
  }

  addSearchItemClicked() {
    this.contentSearchFacade.selectedSearchResults$.pipe(
      take(1),
      map(results => results[0])
    )
    .subscribe(selectedResult => {
      this.actionClicked.emit({ actionName: 'addSearchItem', data: selectedResult});
    });
  }
}
