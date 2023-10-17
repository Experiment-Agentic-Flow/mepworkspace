import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil } from 'rxjs/operators';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { CreateShopRequest } from '@hcworkspace/shared/hvac/standards/model';
import { AsyncPipe } from '@angular/common';
import { SharedUserInterfaceMepCardModule } from '../../../../../../../user-interface/mep-card/src/lib/shared-user-interface-mep-card.module';
import { SharedUserInterfaceMepSpinnerModule } from '../../../../../../../user-interface/mep-spinner/src/lib/shared-user-interface-mep-spinner.module';
import { TranslocoModule } from '@ngneat/transloco';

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
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();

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
