import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ed-bulkedit-supply',
  imports: [CommonModule],
  templateUrl: './bulkedit-supply.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './bulkedit-supply.component.scss',
})
export class BulkEditSupplyComponent {}
