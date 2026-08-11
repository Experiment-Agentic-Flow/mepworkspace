import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-form-block-title',
  templateUrl: './form-block-title.component.html',
  styleUrl: './form-block-title.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FormBlockTitleComponent {
  @Input() numberValue: number;
  @Input() title: string;
  @Input() description?: string;
}
