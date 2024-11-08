import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnInit } from '@angular/core';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  showSpinner: boolean = false;
  constructor(
    private aptrinsicService: AptrinsicService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
    this.showSpinner = true;
    this.router.events.pipe(filter((event): boolean => event instanceof NavigationEnd)).subscribe(() => {
      this.showSpinner = false;
    });
  }
}
