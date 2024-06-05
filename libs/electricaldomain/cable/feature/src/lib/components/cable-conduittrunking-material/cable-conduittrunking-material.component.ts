import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { CableFacade, ConduitTrunkingMaterial, ConduitTrunkingMaterialOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@ngneat/transloco';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-cable-conduittrunking-material',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-conduittrunking-material.component.html',
  styleUrl: './cable-conduittrunking-material.component.scss'
})
export class CableConduittrunkingMaterialComponent {

  conduitTrunkingMat$: Observable<ConduitTrunkingMaterial | undefined>;
  conduitTrunkingMatOpts$: Observable<ConduitTrunkingMaterialOptions | undefined>;

  constructor(private cableFacade: CableFacade) {
    this.conduitTrunkingMat$ = cableFacade.conduitTrunkingMaterial$;
    this.conduitTrunkingMatOpts$ = cableFacade.conduitTrunkingMaterialOpts$;
  }

  onUpdateMaterial(evt: MatSelectChange) : void {
    this.cableFacade.updateCndTrnkMat(evt.value);
  }
}
