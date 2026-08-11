import { Component, EventEmitter, Output, Input, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { SearchFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { ActionsOptions } from './action-panel.options';

@Component({
  selector: 'mep-content-search-action-panel',
  templateUrl: './action-panel.component.html',
  styleUrls: ['./action-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ActionPanelComponent implements OnInit, OnDestroy {
  @Input() options: ActionsOptions = new ActionsOptions();
  @Input() showSelectedSearchResultsCount = false;

  @Output() addItem = new EventEmitter<any>();
  @Output() createItem = new EventEmitter<any>();

  private readonly unsubscribe = new Subject<void>();

  enableAddSearchItemButton$;
  selectedSearchResultsCount: number;

  constructor(private searchFacade: SearchFacade) {}

  ngOnInit() {
    this.enableAddSearchItemButton$ = this.searchFacade.selectedSearchResults$.pipe(
      map((selected) => selected.length > 0)
    );

    this.searchFacade.selectedSearchResults$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedSearchResults) => {
      this.selectedSearchResultsCount = selectedSearchResults?.length;
    });
  }

  addSearchItemClicked() {
    this.addItem.emit();
  }

  createNewItemClicked() {
    this.createItem.emit();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
