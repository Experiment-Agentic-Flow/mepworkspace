import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutomaticFittingsToggleFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'mep-takeoff-auto-fittings-toggle',
  templateUrl: './auto-fittings-toggle.component.html',
  styleUrls: ['./auto-fittings-toggle.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffAutoFittingsToggleComponent {
  readonly isFittingGenerationEnabled = toSignal(
    this.autoFittingsToggleFacade.isFittingGenerationEnabled$.pipe(
      debounceTime(1) // HACK: debounce to prevent dx-switch from toggling back immediately after clicking
    )
  );

  private coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly isMeasureLinked = toSignal(this.coreTakeoffApi.isMeasureLinked$);
  readonly isToggleDisabled = computed(
    () => !this.autoFittingsToggleFacade.isFittingGenerationSupported() || this.isMeasureLinked()
  );

  constructor(private autoFittingsToggleFacade: AutomaticFittingsToggleFacade) {}

  onToggleClicked() {
    this.autoFittingsToggleFacade.generateFittingsToggled();
  }
}
