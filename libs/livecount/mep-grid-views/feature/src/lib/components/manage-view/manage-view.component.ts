import { Component, OnInit } from '@angular/core';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-manage-view',
  templateUrl: './manage-view.component.html',
  styleUrls: ['./manage-view.component.scss'],
})
export class ManageViewComponent implements OnInit {
  isPopupVisible$: Observable<boolean>;
  isViewSaving$: Observable<boolean>;

  constructor(private mepGridViewsFacade: MepGridViewsFacade) {

  }

  ngOnInit(): void {
    // TODO: set isPopupVisible$ from redux when saving and saved/cancelled
    this.isPopupVisible$ = this.mepGridViewsFacade.isPopupVisible$; // - isPopupVisible
    // TODO: set isViewSaving$ from redux when saving is in progress
    this.isViewSaving$ = of(false); // -isLayerSaveInProgress
  }

  onSaveViewCanceled() {
    this.mepGridViewsFacade.toggleCreateViewDialog(false);
  }

  onShowing(e: any) {
    //different approach to handle overlay styles
    //https://supportcenter.devexpress.com/ticket/details/t684542/customize-dx-overlay-content-css/
    e.component._$content[0].style.overflow = 'visible';
  }

}
