import { Component, OnInit, Input } from '@angular/core';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { Observable, of } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss']
})
export class ItemDetailsComponent implements OnInit {
  @Input() selectedItemDetails: LuckinsFittingViewModel;

  showDetailsSpinner$: Observable<boolean>;
  isItemDetailsVisible$: Observable<boolean>;

  constructor(private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.isItemDetailsVisible$ = this.contentDataService.showItemDetails$;
    this.showDetailsSpinner$ = this.contentDataService.showDetailsSpinner$;
  }
}
