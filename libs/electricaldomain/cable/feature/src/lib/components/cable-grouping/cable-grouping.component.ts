import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { CableParallelCablesUi } from '../cable-parallel-cables/cable-parallel-cables.ui';
import { CableGroupedCablesComponent } from '../cable-grouped-cables/cable-grouped-cables.component';
import { CableArrangementUi } from '../cable-arrangement/cable-arrangement.ui';
import { CableSupportUi } from '../cable-support/cable-support.ui';
import { CableGroupedDeratingComponent } from '../cable-grouped-derating/cable-grouped-derating.component';
import { CableGroupedSpacingComponent } from '../cable-grouped-spacing/cable-grouped-spacing.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';

@Component({
  selector: 'mep-cable-grouping',
  imports: [
    CommonModule,
    CableParallelCablesUi,
    CableGroupedCablesComponent,
    CableArrangementUi,
    CableSupportUi,
    CableGroupedDeratingComponent,
    CableGroupedSpacingComponent,
  ],
  templateUrl: './cable-grouping.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-grouping.component.scss'],
})
export class CableGroupingComponent {
  groupedNoInGroup$: Observable<number | undefined>;

  constructor(cableFacade: CableFacade) {
    this.groupedNoInGroup$ = cableFacade.groupedNoInGroup$;
  }
}
