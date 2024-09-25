import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-home-review-link',
  templateUrl: './home-review-link.component.html',
  styleUrl: './home-review-link.component.scss',
})
export class HomeReviewLinkComponent {
  @Input() linkText: string;
  @Input() linkIcon: string;
  @Input() linkRoute?: string = '/search';
}
