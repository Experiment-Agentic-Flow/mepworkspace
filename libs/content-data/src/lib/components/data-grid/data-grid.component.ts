import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  @Input() displayGridSpinner$: Observable<boolean>;
  @Input() noDataGridText$: Observable<string>;
  @Output() itemDetailsEvent = new EventEmitter<LuckinsFittingViewModel>();
  @Output() displayDetailsSpinner$: EventEmitter<boolean> = new EventEmitter(false);
  @Output() noDataDetailsText$: EventEmitter<string> = new EventEmitter();

  selectedItemId: string;
  searchResults$ = this.contentDataFacade.allContentData$;
  gridColumns$ = this.contentDataFacade.gridColumns$;
  itemDetails: LuckinsFittingViewModel;

  constructor(public sanitizer: DomSanitizer, private contentDataFacade: ContentDataFacade) {}

  ngOnInit() {
    this.searchResults$
      .pipe(
        map(results => {
          if (results) {
            this.displayGridSpinner$ = of(false);
          }
          if (results.length == 0) {
            this.noDataGridText$ = of('No results found');
          }
        })
      )
      .subscribe();
  }

  rowClicked(event) {
    this.selectedItemId = event.data.fittingEntryID || event.data.tsiItemCode;
    this.contentDataFacade.selectRowItem(this.selectedItemId);
    if (event.data.tsiItemCode) {
      this.displayDetailsSpinner$.emit(true);
      this.noDataDetailsText$.emit('');
      this.itemDetailsEvent.emit(null);
    }

    this.contentDataFacade.itemDetails$
      .pipe(
        map(result => {
          this.itemDetails = result;
          this.itemDetailsEvent.emit(this.itemDetails);
          this.displayDetailsSpinner$.emit(false);
        })
      )
      .subscribe();
  }
}
