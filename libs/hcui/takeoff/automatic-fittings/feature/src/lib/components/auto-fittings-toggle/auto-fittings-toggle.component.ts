import { Component, OnInit } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

@Component({
  selector: 'mep-takeoff-auto-fittings',
  templateUrl: './auto-fittings-toggle.component.html',
  styleUrls: ['./auto-fittings-toggle.component.scss'],
})
export class TakeoffAutoFittingsToggleComponent implements OnInit {
  isFittingGenerationEnabled$: Observable<boolean>;

  constructor(private autoFittingsToggleFacade: AutomaticFittingsToggleFacade, private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.isFittingGenerationEnabled$ = this.autoFittingsToggleFacade.isFittingGenerationEnabled$;
  }

  onGeAutoFittingsToggleChanged(e) {
    this.autoFittingsToggleFacade.generateFittingsToggled(e);
  }
}
