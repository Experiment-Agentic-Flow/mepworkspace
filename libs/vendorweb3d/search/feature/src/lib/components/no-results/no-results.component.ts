import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-no-results',
  templateUrl: './no-results.component.html',
  styleUrl: './no-results.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NoResultsComponent {
  constructor() {}
}
