import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableParallelCablesUi } from '../cable-parallel-cables/cable-parallel-cables.ui';

@Component({
  selector: 'mep-cable-grouping',
  standalone: true,
  imports: [CommonModule, CableParallelCablesUi],
  templateUrl: './cable-grouping.component.html',
  styleUrls: ['./cable-grouping.component.scss'],
})
export class CableGroupingComponent {}
