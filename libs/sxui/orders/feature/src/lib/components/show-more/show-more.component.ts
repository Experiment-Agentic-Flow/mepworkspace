import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-show-more',
  templateUrl: './show-more.component.html',
  styleUrls: ['./show-more.component.scss'],
  standalone: false,
})
export class ShowMoreComponent {
  @Input() showMore: boolean = true;
}
