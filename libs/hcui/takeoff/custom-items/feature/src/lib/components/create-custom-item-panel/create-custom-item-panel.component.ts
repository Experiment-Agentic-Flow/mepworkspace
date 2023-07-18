import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  @Input() isAutoFittingsEnabled = false;

  currency$: Observable<string>;

  constructor(private takeoffStateService: StateService) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
