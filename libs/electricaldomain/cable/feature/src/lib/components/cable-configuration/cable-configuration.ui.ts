import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { CableConfig, CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { TranslocoDirective } from '@jsverse/transloco';
import { CableConduittrunkingMaterialComponent } from '../cable-conduittrunking-material/cable-conduittrunking-material.component';

@Component({
  selector: 'mep-cable-configuration-ui',
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective, CableConduittrunkingMaterialComponent],
  templateUrl: './cable-configuration.ui.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-configuration.ui.scss'],
})
export class CableConfigurationUi {
  cableConfig$: Observable<CableConfig | undefined>;
  cableConfigOpts$: Observable<SelectionOptions<CableConfig> | undefined>;

  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.cableConfig$ = cableFacade.cableConfig$;
    this.cableConfigOpts$ = cableFacade.fetchedConfigurationOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateConfig(event: MatSelectChange): void {
    this.cableFacade.configUpdated(event.value);
  }
}
