import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss']
})
export class DataGridComponent implements OnInit {
  @Output() itemDetailsEvent = new EventEmitter<LuckinsFittingViewModel>();
  selectedItemId: string;
  searchResults$ = this.contentDataFacade.allContentData$;
  gridColumns$ = this.contentDataFacade.gridColumns$;
  itemDetails: LuckinsFittingViewModel;

  constructor(public sanitizer: DomSanitizer, private contentDataFacade: ContentDataFacade) {}

  ngOnInit() {}

  rowClicked(event) {
    this.selectedItemId = event.data.fittingEntryID || event.data.tsiItemCode;
    this.contentDataFacade.selectRowItem(this.selectedItemId);

    this.contentDataFacade.itemDetails$
      .pipe(
        map(result => {
          this.itemDetails = result;
          this.itemDetailsEvent.emit(this.itemDetails);
        })
      )
      .subscribe();
  }
}
