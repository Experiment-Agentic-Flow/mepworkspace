import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { EmptyStateData } from './empty-state-data';

@Component({
  selector: 'twineworkspace-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class EmptyStateComponent {
  noIcon = EmptyStateData.noIcon;

  @Input() id: string;
  @Input() iconWidth: string = '120px';
  // For different icon (like empty-wbs.svg)
  @Input() icon: string = 'common-empty-state-item.svg';
  @Input() isHorizontal: boolean = true;
  @Input() title: string;
  @Input() maxTextWidth: string;
  @Input() innerText: string;
  // Can have style but not class
  @Input() backgroundColor: string = '#EEF3F6';
  @Input() titleWidth: string;
}
