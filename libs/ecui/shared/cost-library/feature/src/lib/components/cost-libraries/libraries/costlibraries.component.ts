import { Component, EventEmitter, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'twineworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CostLibrariesComponent {
  isNotFound = false;
  isTimeOut = false;
  notFound: string;
  timeOut: string;
  alertMessage: string;
  showAlert = false;
  @Output() loaderStatus = new EventEmitter<{ showLoader: boolean }>();

  constructor(
    private router: Router,
    private translation: TranslocoService,
    private route: ActivatedRoute
  ) {
    this.notFound = this.translation.translate('costLibrary.costLibraryNotFound');
    this.timeOut = this.translation.translate('costLibrary.timeOut');
    this.alertMessage = this.translation.translate('costLibrary.alertMessage');
    if (this.route) {
      this.isNotFound = this.route.snapshot.queryParamMap.get('isNotFound') === 'true' ? true : false;
      this.isTimeOut = this.route.snapshot.queryParamMap.get('isTimeOut') === 'true' ? true : false;
    }
  }

  btnClick() {
    return this.router.navigate([`/libraries/costs/create`]);
  }

  newCostLibraryFromScratch() {
    this.router.navigate(['/libraries/costs/create']);
  }

  closeAlert() {
    this.isNotFound = false;
    this.isTimeOut = false;
    return this.router.navigate(['/libraries']);
  }

  setLoaderStatus(event: { showLoader: boolean; showAlert: boolean }) {
    this.loaderStatus.emit({ showLoader: event.showLoader });
    this.showAlert = event.showAlert;
  }
}
