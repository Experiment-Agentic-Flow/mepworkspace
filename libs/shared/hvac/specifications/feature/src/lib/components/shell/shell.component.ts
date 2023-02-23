import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-specifications-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  private currentCustomerName: string;

  isSpinnerVisible = false;
    
  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly stateService: StateService) {

    console.log('ShellComponent: ', 'constructor start'); //TODO remove

    this.stateService.customer$
      .pipe(take(1))
      .subscribe((customer) => {
        this.currentCustomerName = customer.accountName;
        console.log('ShellComponent: ', 'Assign account name: ', this.currentCustomerName); //TODO remove
      });

    console.log('ShellComponent: ', 'constructor end'); //TODO remove
  }

  ngOnInit(): void {
    console.log('ShellComponent: ', 'ngOnInit start'); //TODO remove

    console.log('ShellComponent: ', 'ngOnInit execute initializeShop'); //TODO remove

    this.isSpinnerVisible = true;
    this.hvacSpecificationsFacade.initializeShop(this.currentCustomerName);
    this.hvacSpecificationsFacade.selectedShopId$.pipe(takeUntil(this.unsubscribe$)).subscribe((shopId) => {
    console.log('ShellComponent: ', 'receiving notification on selectedShopId: ', shopId); //TODO remove
      if (shopId) {
        this.isSpinnerVisible = false;
      } // TODO - how to handle if this doesn't work out? - https://rxjs.dev/api/operators/timeout might have the answer you're looking for
    });

    console.log('ShellComponent: ', 'ngOnInit end'); //TODO remove
  }

  ngOnDestroy(): void {
    console.log('ShellComponent: ', 'ngOnDestroy start'); //TODO remove

    this.unsubscribe$.next();

    console.log('ShellComponent: ', 'ngOnDestroy end'); //TODO remove
  }
}
