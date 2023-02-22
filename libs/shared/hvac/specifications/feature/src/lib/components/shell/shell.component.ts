import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-csui-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss']
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly unsubscribe = new Subject();
  private currentCustomerName: string;
    
  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly stateService: StateService) {

    this.stateService.customer$
      .pipe(take(1))
      .subscribe((customer) => (this.currentCustomerName = customer.accountName));
  }

  ngOnInit(): void {
    this.hvacSpecificationsFacade.initializeShops(this.currentCustomerName);
  }

  ngOnDestroy(): void { //TODO needed?
    this.unsubscribe.next();
  }
}
