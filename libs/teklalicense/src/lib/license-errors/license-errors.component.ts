import { Component, OnInit, OnDestroy } from '@angular/core';
import { TeklaLicenseApi } from './../publicapi/TeklaLicenseApi';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'tekla-license-errors',
  templateUrl: './license-errors.component.html',
  styleUrls: ['./license-errors.component.scss']
})
export class LicenseErrorsComponent implements OnInit, OnDestroy {
  getCustomerError: string;
  unsubscribe = new Subject<void>();

  constructor(private appApi: TeklaLicenseApi) { }

  ngOnInit() {
    this.appApi.customerError$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        // Splitting the status code from error message
        this.getCustomerError = error.split('Status:')[1];
      }
    })
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
