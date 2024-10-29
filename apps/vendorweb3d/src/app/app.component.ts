import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  constructor(private aptrinsicService: AptrinsicService) {}

  ngOnInit(): void {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
  }
}
