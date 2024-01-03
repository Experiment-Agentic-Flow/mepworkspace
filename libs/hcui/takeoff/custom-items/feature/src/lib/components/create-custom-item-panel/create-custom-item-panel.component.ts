import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CreateCustomItemPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { map } from 'rxjs/operators';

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
  }

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  get titleKey$(): Observable<string> {
    return this.takeoffStateService.featureDevEditAssemblyAfterTO$.pipe(map((value: boolean) => value ? 'takeoffCustomItemsFeature.customItem.createAndTakeoffTitle' : 'takeoffCustomItemsFeature.customItem.customItemTitle'));
  }
  
  onTakeoffCommitted() {
    this.customItemsPanelFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
