import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-disclaimer-popup-content',
  templateUrl: './disclaimer-popup-content.component.html',
  styleUrl: './disclaimer-popup-content.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DisclaimerPopupContentComponent {
  constructor() {}
}
