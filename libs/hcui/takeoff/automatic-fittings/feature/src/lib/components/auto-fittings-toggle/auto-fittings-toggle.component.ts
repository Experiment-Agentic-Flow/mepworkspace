import { Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'mep-takeoff-auto-fittings-toggle',
  templateUrl: './auto-fittings-toggle.component.html',
  styleUrls: ['./auto-fittings-toggle.component.scss'],
  standalone: false,
})
export class TakeoffAutoFittingsToggleComponent {
  readonly isFittingGenerationEnabled = toSignal(
    this.autoFittingsToggleFacade.isFittingGenerationEnabled$.pipe(
      debounceTime(1) // HACK: debounce to prevent dx-switch from toggling back immediately after clicking
    )
  );

  private readonly isMeasureLinked = toSignal(this.coreTakeoffFacade.isMeasureLinked$);
  readonly isToggleDisabled = computed(
    () => !this.autoFittingsToggleFacade.isFittingGenerationSupported() || this.isMeasureLinked()
  );

  constructor(
    private autoFittingsToggleFacade: AutomaticFittingsToggleFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  onToggleClicked() {
    this.autoFittingsToggleFacade.generateFittingsToggled();
  }
}
