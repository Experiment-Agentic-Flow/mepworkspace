import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-takeoff-auto-fittings-toggle',
  templateUrl: './auto-fittings-toggle.component.html',
  styleUrls: ['./auto-fittings-toggle.component.scss'],
  standalone: false
})
export class TakeoffAutoFittingsToggleComponent implements OnInit {
  isFittingGenerationEnabled$: Observable<boolean>;
  isToggleDisabled$: Observable<boolean>;

  constructor(private autoFittingsToggleFacade: AutomaticFittingsToggleFacade, private coreTakeoffFacade: CoreTakeoffFacade) {}

  ngOnInit(): void {
    this.autoFittingsToggleFacade.generateFittingsToggleInit();
    this.isFittingGenerationEnabled$ = this.autoFittingsToggleFacade.isFittingGenerationEnabled$;
    this.isToggleDisabled$ = this.coreTakeoffFacade.isMeasureLinked$;
  }

  onGeAutoFittingsToggleChanged() {
    this.autoFittingsToggleFacade.generateFittingsToggled();
  }
}
