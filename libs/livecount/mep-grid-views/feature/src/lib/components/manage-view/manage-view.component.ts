import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-manage-view',
  templateUrl: './manage-view.component.html',
  styleUrls: ['./manage-view.component.css'],
})
export class ManageViewComponent implements OnInit {
  isPopupVisible$: Observable<boolean>;
  isViewSaving$: Observable<boolean>;

  ngOnInit(): void {
    // TODO: set isPopupVisible$ from redux when saving and saved/cancelled
    this.isPopupVisible$ = of(true); // - isPopupVisible
    // TODO: set isViewSaving$ from redux when saving is in progress
    this.isViewSaving$ = of(false); // -isLayerSaveInProgress
  }

  onSaveAsClicked() {
    // toggle true? - createLayerPopupVisible
  }

  onSaveViewCanceled() {
    // toggle false? - createLayerPopupVisible
  }

  onShowing(e: any) {
    //different approach to handle overlay styles
    //https://supportcenter.devexpress.com/ticket/details/t684542/customize-dx-overlay-content-css/
    e.component._$content[0].style.overflow = 'visible';
  }

}
