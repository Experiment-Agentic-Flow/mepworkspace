import { Component, OnInit, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-item-details',
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.scss']
})
export class ItemDetailsComponent implements OnInit {

  @Input() selectedItemDetails: LuckinsFittingViewModel;

  ngOnInit() {
  }
}
