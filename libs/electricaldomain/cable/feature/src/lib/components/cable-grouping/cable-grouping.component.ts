import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableParallelCablesUi } from '../cable-parallel-cables/cable-parallel-cables.ui';
import { CableGroupedCablesComponent } from '../cable-grouped-cables/cable-grouped-cables.component';
import { CableArrangementUi } from '../cable-arrangement/cable-arrangement.ui';
import { CableSupportUi } from '../cable-support/cable-support.ui';

@Component({
  selector: 'mep-cable-grouping',
  standalone: true,
  imports: [CommonModule, CableParallelCablesUi, CableGroupedCablesComponent, CableArrangementUi, CableSupportUi],
  templateUrl: './cable-grouping.component.html',
  styleUrls: ['./cable-grouping.component.scss'],
})
export class CableGroupingComponent {}
