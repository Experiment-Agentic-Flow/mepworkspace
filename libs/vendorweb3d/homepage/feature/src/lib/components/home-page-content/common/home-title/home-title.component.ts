import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-home-title',
  templateUrl: './home-title.component.html',
  styleUrl: './home-title.component.scss',
  standalone: false,
})
export class HomeTitleComponent {
  @Input() titleText: string;
  @Input() titleIcon: string;
  @Input() linkRoute: string;
  @Input() showCategories?: boolean;
}
