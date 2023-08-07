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
  region: string;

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
    this.hvacStandardsFacade.initializeShop(shopName, this.getCurrencyBasedOnRegion(this.region));
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
  private getCurrencyBasedOnRegion(region: string): string {
    switch (region) {
      case "UK":
        return "GBP";
      case "CA":
        return "CAD";
      default:
        return "USD";
    }
  }
  }
