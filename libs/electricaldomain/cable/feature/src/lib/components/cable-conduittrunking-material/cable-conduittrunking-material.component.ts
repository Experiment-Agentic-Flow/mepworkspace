import { CommonModule } from '@angular/common';
import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import {
  CableFacade,
  ConduitTrunkingMaterial,
  ConduitTrunkingMaterialOptions,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-cable-conduittrunking-material',
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-conduittrunking-material.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './cable-conduittrunking-material.component.scss',
})
export class CableConduittrunkingMaterialComponent {
  conduitTrunkingMat$: Observable<ConduitTrunkingMaterial | undefined>;
  conduitTrunkingMatOpts$: Observable<ConduitTrunkingMaterialOptions | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.conduitTrunkingMat$ = cableFacade.conduitTrunkingMaterial$;
    this.conduitTrunkingMatOpts$ = cableFacade.conduitTrunkingMaterialOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateMaterial(evt: MatSelectChange): void {
    this.cableFacade.updateCndTrnkMat(evt.value);
  }
}
