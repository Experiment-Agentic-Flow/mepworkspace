import { Component, OnInit, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentDataService } from '../../services/content-data.service';
import { LuckinsFittingViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Component({
  selector: 'mep-luckins-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss'],
})
export class ItemDetailsComponent implements OnInit {
  @Input() selectedItemDetails: LuckinsFittingViewModel;

  showDetailsSpinner$: Observable<boolean>;
  isItemDetailsVisible$: Observable<boolean>;
  showNoItemDetails$: Observable<boolean>;

  constructor(private contentDataService: ContentDataService) {}

  ngOnInit() {
    this.isItemDetailsVisible$ = this.contentDataService.showItemDetails$;
    this.showDetailsSpinner$ = this.contentDataService.showDetailsSpinner$;
    this.showNoItemDetails$ = this.contentDataService.showNoItemDetails$;
  }
}
