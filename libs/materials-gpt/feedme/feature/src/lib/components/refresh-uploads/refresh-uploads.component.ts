import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-refresh-uploads',
  templateUrl: './refresh-uploads.component.html',
  styleUrl: './refresh-uploads.component.scss',
  standalone: true,
  imports: [DxTooltipModule, CommonModule],
})
export class RefreshUploadsComponent {
  @Input() lastLoadedAt: Date;
  @Output() reload: EventEmitter<void> = new EventEmitter<void>();

  reloadUploads(): void {
    this.reload.emit();
  }
}
