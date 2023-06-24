import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-standards-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();

  customerAccountName: string;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly stateService: StateService) {

    this.stateService.customer$
      .pipe(take(1))
      .subscribe((customer) =>
        this.customerAccountName = customer.accountName
      );
  }

  ngOnInit(): void {
    let shopName = this.customerAccountName;
    const maxLength = 128; // Imposed by the API
    if (shopName.length > maxLength) {
      // Max size allowed by Trimble Profiles is 1000: https://docs.trimblecloud.com/profiles/api-definition/index.html#tag/accounts,
      shopName = shopName.substring(0, maxLength);
    }
    this.hvacStandardsFacade.initializeShop(shopName);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
