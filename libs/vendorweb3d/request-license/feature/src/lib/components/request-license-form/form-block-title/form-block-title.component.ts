import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-form-block-title',
  templateUrl: './form-block-title.component.html',
  styleUrl: './form-block-title.component.scss',
  standalone: false,
})
export class FormBlockTitleComponent {
  @Input() numberValue: number;
  @Input() title: string;
  @Input() description?: string;
}
