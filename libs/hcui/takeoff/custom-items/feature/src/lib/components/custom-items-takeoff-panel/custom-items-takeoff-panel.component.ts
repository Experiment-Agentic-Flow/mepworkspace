import { Component, Input, OnInit } from '@angular/core';
import { CustomItemsTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
  providers: [CustomItemsTakeoffPanelFacade],
  standalone: false
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  @Input() isAutoFittingsEnabled = false;
  currency$: Observable<string>;

  constructor(private takeoffStateService: StateService, private customItemsTakeoffPanelFacade: CustomItemsTakeoffPanelFacade) {}

  ngOnInit() {
    this.currency$ = this.takeoffStateService.currencySymbol$;
  }

  onTakeoffCommitted() {
    this.customItemsTakeoffPanelFacade.takeoffCommitted();
  }
}
