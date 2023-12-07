import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { CreateShopRequest } from '@hcworkspace/shared/hvac/standards/model';
import { AsyncPipe } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-hvac-standards-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepCardModule,
    AsyncPipe,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  customerAccountName: string;
  region: Region;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly stateService: StateService) {

    this.stateService.applicationSettings$
      .pipe(take(1))
      .subscribe((customer) =>
        this.region = customer.region
      );
  }

  ngOnInit(): void {
    const shopName = "My First Shop";
    let shopRequest: CreateShopRequest = { name: shopName, currency: this.getCurrencyBasedOnRegion(this.region) }
    this.hvacStandardsFacade.initializeShop(shopRequest);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  // Will return the currency based on the region specified
  private getCurrencyBasedOnRegion(region: Region): string {
    switch (region) {
      case "UK":
        return "GBP";
      case "CA":
        return "CAD";
      case "CH":
        return "CHF"
      default:
        return "USD";
    }
  }
}
