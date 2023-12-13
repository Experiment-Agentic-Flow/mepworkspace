import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
  providers: [CreateCustomItemPanelFacade],
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();
  @Input() isAutoFittingsEnabled = false;

  currency$: Observable<string>;
  editAssemblyFF = false;

  constructor(private takeoffStateService: StateService, private customItemsPanelFacade: CreateCustomItemPanelFacade) {
    this.takeoffStateService.featureDevEditAssemblyAfterTO$.pipe(take(1)).subscribe((enabled) => {
      this.editAssemblyFF = enabled;
    });
  }

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  onTakeoffCommitted() {
    this.customItemsPanelFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
