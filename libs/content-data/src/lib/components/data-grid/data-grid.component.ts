import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  @Output() displayDetailsSpinner$: EventEmitter<Observable<boolean>> = new EventEmitter(false);
  @Output() noDataDetailsText$: EventEmitter<Observable<string>> = new EventEmitter();
  @Input() displayGridSpinner$: Observable<boolean>;
  @Input() noDataGridText$: Observable<string>;
  selectedItemId: string;
  searchResults$ = this.contentDataFacade.allContentData$;
  gridColumns$ = this.contentDataFacade.gridColumns$;

  constructor(public sanitizer: DomSanitizer, private contentDataFacade: ContentDataFacade) {
  }

  ngOnInit() {
    this.searchResults$.pipe(map(results => {
      if(results){
        this.displayGridSpinner$ = of(false);
      }
      if(results.length == 0) {
        this.noDataGridText$ = of("No results found");
      }
    })).subscribe();
  }

  rowClicked(event) {
    this.selectedItemId = event.data.fittingEntryID || event.data.tsiItemCode;
    this.contentDataFacade.selectRowItem(this.selectedItemId);
    if(event.data.tsiItemCode) {
      this.displayDetailsSpinner$.emit(of(true));
      this.noDataDetailsText$.emit(of(""));
    }
  }
}
