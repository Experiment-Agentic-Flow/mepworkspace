import { Component, Input, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  @Input() isAutoFittingsEnabled = false;
  currency$: Observable<string>;

  constructor(private takeoffStateService: StateService) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }
}
