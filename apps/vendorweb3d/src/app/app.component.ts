import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Component, OnInit } from '@angular/core';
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
