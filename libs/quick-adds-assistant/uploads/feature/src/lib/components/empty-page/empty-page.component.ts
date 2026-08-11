import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-empty-page',
  templateUrl: './empty-page.component.html',
  styleUrl: './empty-page.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmptyPageComponent {
  @Input() isFileUploading: boolean;
  @Input() allowMultiple: boolean;
}
