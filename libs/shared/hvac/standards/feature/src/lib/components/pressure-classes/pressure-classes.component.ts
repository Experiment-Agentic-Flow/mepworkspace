import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { StateService } from '../../application-services/state.service';
import { take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-standards-pressure-classes',
  templateUrl: './pressure-classes.component.html',
  styleUrls: ['./pressure-classes.component.scss']
})
export class PressureClassesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  isSpinnerVisible = false;
    
  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly stateService: StateService) {
  }

  ngOnInit(): void {
    this.isSpinnerVisible = true;
    this.hvacStandardsFacade.selectedShopId$.pipe(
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
