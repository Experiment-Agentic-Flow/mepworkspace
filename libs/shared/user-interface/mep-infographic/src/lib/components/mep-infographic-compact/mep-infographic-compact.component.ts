import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-infographic-compact',
  templateUrl: './mep-infographic-compact.component.html',
  styleUrls: ['./mep-infographic-compact.component.scss'],
  standalone: false,
})
export class MepInfographicCompactComponent {
  @Input() title: string;
  @Input() imgSrc: string;
}
