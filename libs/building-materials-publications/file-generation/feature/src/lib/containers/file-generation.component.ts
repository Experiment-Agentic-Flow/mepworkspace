import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NotificationsManagerService } from '../services';
import { NoAccessModalComponent } from '../components/no-access-modal/no-access-modal.component';

@Component({
  selector: 'mep-file-generation',
  imports: [CommonModule, RouterModule, NoAccessModalComponent],
  templateUrl: './file-generation.component.html',
  styleUrl: './file-generation.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileGenerationComponent {
  private readonly notificationsManager = inject(NotificationsManagerService);

  protected readonly toastConfig = this.notificationsManager.toastConfig;
  protected readonly dismissToast = () => this.notificationsManager.dismissToast();
}
