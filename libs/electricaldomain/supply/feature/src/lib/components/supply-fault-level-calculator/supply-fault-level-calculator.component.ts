import { Component, CUSTOM_ELEMENTS_SCHEMA, Input, ChangeDetectionStrategy } from '@angular/core';

/**
 * @deprecated This component is obsolete and should not be used.
 */
@Component({
  selector: 'mep-supply-fault-level-calculator',
  standalone: true,
  imports: [],
  templateUrl: './supply-fault-level-calculator.component.html',
  styleUrl: './supply-fault-level-calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyFaultLevelCalculatorComponent {
  @Input({ required: true }) earthFaultLevelRe!: number;

  constructor() {
    throw new Error('SupplyFaultLevelCalculatorComponent is obsolete and should not be used.');
  }
}
