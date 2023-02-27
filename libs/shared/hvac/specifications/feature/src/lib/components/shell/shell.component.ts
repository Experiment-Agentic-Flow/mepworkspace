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
    
  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly stateService: StateService) {

    console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'constructor start'); //TODO remove

    this.stateService.customer$
      .pipe(take(1))
      .subscribe((customer) => {
        this.customerAccountName = customer.accountName;
        console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'Assign account name:', this.customerAccountName); //TODO remove
      });

    console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'constructor end'); //TODO remove
  }

  ngOnInit(): void {
    console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'ngOnInit start'); //TODO remove

    console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'ngOnInit execute initializeShop'); //TODO remove

    this.isSpinnerVisible = true;
    let shopName = this.customerAccountName;
    const maxLength = 128; // Imposed by the API
    if (shopName.length > maxLength) {
      // Max size allowed by Trimble Profiles is 1000: https://docs.trimblecloud.com/profiles/api-definition/index.html#tag/accounts,
      shopName = shopName.substring(0, maxLength);
    }
    this.hvacSpecificationsFacade.initializeShop(shopName);
    this.hvacSpecificationsFacade.selectedShopId$.pipe(
      tap(() => console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'Tap shop received:')), // TODO remove
      takeUntil(this.unsubscribe$)).subscribe((shopId) => {
        console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'receiving notification on selectedShopId:', shopId); //TODO remove
        if (shopId) {
          this.isSpinnerVisible = false;
        } else {
          // The user will be redirected to the \apiError page if there are API erorrs while the shop is initialized
        }
      }
    );

    console.log(new Date().toLocaleTimeString(), 'ShellComponent:', 'ngOnInit end'); //TODO remove
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
