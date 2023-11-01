import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

@Component({
  selector: 'mep-auto-fittings',
  templateUrl: './auto-fittings.component.html',
  styleUrls: ['./auto-fittings.component.scss'],
})
export class AutoFittingsComponent implements OnInit {
  isAutoFittingsPreviewVisible = false;
  isFittingGenerationEnabled$: Observable<boolean>;

  constructor(private stateService: StateService, private autoFittingsToggleFacade: AutomaticFittingsToggleFacade) {
    this.isFittingGenerationEnabled$ = this.autoFittingsToggleFacade.isFittingGenerationEnabled$;
  }

  ngOnInit() {
    this.stateService.featureDevAutomaticFittingsPreview$
      .pipe(take(1))
      .subscribe(
        (featureDevAutomaticFittingsPreview) => (this.isAutoFittingsPreviewVisible = featureDevAutomaticFittingsPreview)
      );
  }
}
