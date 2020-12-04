import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';

@Component({
  selector: 'mep-add-takeoff-item',
  templateUrl: './add-takeoff-item.component.html',
  styleUrls: ['./add-takeoff-item.component.scss']
})
export class AddTakeoffItemComponent implements OnInit {
  isOpen$: Observable<boolean> = this.estimateTakeoffFacade.isAddTakeoffItemSliderOpened$;

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private contentSearchService: ContentSearchService
  ) {}

  ngOnInit() {
    this.contentSearchService.events.searchItemAdded$.subscribe(() => {
      this.estimateTakeoffFacade.toggleAddTakeoffItemSlider(true);
    });
  }
}
