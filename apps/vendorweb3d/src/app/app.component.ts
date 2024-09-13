import { Component } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchService } from '@hcworkspace/vendorweb3d/search/feature';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private unsubscribe = new Subject<void>();
  constructor(
    private searchService: SearchService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit() {
    this.searchService.loadTreeData();

    this.searchFacade.selectSchedule$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedSchedule: Schedule) => {
      this.searchService.loadSchedule(selectedSchedule.id);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
