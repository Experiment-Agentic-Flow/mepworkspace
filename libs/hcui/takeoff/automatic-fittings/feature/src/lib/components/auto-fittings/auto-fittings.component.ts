import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';

@Component({
  selector: 'mep-auto-fittings',
  templateUrl: './auto-fittings.component.html',
  styleUrls: ['./auto-fittings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutoFittingsComponent implements OnInit {
  isFittingGenerationEnabled$: Observable<boolean>;

  constructor(private autoFittingsToggleFacade: AutomaticFittingsToggleFacade) {
    this.isFittingGenerationEnabled$ = this.autoFittingsToggleFacade.isFittingGenerationEnabled$;
  }

  ngOnInit() {}
}
