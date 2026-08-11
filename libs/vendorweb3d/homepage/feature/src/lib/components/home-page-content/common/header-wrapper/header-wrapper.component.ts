import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-header-wrapper',
  templateUrl: './header-wrapper.component.html',
  styleUrl: './header-wrapper.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HeaderWrapperComponent {
  @Input() titleText: string;
  @Input() titleIcon: string;
  @Input() linkText: string;
  @Input() linkIcon: string;
  @Input() linkRoute?: string = '/search';
  @Input() showCategories?: boolean;
}
