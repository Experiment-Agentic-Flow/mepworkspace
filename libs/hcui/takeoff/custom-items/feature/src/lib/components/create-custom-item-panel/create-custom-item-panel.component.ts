import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  @Input() isAutoFittingsEnabled = false;

  currency$: Observable<string>;

  constructor(private takeoffStateService: StateService, private customItemsFacade: CustomItemsTakeoffFacade) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  onTakeoffCommitted() {
    this.customItemsFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
