import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-refresh-uploads',
  templateUrl: './refresh-uploads.component.html',
  styleUrl: './refresh-uploads.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RefreshUploadsComponent {
  @Input() lastLoadedAt: Date;
  @Output() reload: EventEmitter<void> = new EventEmitter<void>();

  reloadUploads(): void {
    this.reload.emit();
  }
}
