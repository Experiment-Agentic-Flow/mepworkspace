import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { StateService } from '../../application-services/state.service';
@Component({
  selector: 'mep-takeoff-auto-fittings-toggle',
  templateUrl: './auto-fittings-toggle.component.html',
  styleUrls: ['./auto-fittings-toggle.component.scss'],
})
export class TakeoffAutoFittingsToggleComponent implements OnInit {
  isFittingGenerationEnabled$: Observable<boolean>;
  isToggleDisabled$: Observable<boolean>;

  constructor(private autoFittingsToggleFacade: AutomaticFittingsToggleFacade, private stateService: StateService) {}

  ngOnInit(): void {
    this.autoFittingsToggleFacade.generateFittingsToggleInit();
    this.isFittingGenerationEnabled$ = this.autoFittingsToggleFacade.isFittingGenerationEnabled$;
    this.isToggleDisabled$ = this.stateService.measureReadOnly$;
  }

  onGeAutoFittingsToggleChanged() {
    this.autoFittingsToggleFacade.generateFittingsToggled();
  }
}
