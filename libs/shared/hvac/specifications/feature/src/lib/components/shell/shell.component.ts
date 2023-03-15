import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-specifications-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();

  customerAccountName: string;
  isSpinnerVisible = false;
  showSiteUnderConstruction = false;
    
  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly stateService: StateService) {

    this.stateService.customer$
      .pipe(take(1))
      .subscribe((customer) =>
        this.customerAccountName = customer.accountName
      );

    this.stateService.featureShowSiteUnderConstruction$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((showSiteUnderConstruction: boolean) => {
        this.showSiteUnderConstruction = showSiteUnderConstruction;
    });
  }

  ngOnInit(): void {
    this.isSpinnerVisible = true;
    let shopName = this.customerAccountName;
    const maxLength = 128; // Imposed by the API
    if (shopName.length > maxLength) {
      // Max size allowed by Trimble Profiles is 1000: https://docs.trimblecloud.com/profiles/api-definition/index.html#tag/accounts,
      shopName = shopName.substring(0, maxLength);
    }
    this.hvacSpecificationsFacade.initializeShop(shopName);
    this.hvacSpecificationsFacade.selectedShopId$.pipe(
      takeUntil(this.unsubscribe$)).subscribe((shopId) => {
        if (shopId) {
          this.isSpinnerVisible = false;
        } else {
          // The user will be redirected to the \apiError page if there are API erorrs while the shop is initialized
        }
      }
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
