import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NotificationsManagerService } from '../services';

@Component({
  selector: 'mep-file-generation',
  imports: [CommonModule, RouterModule],
  templateUrl: './file-generation.component.html',
  styleUrl: './file-generation.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileGenerationComponent {
  private readonly notificationsManager = inject(NotificationsManagerService);

  protected readonly toastConfig = this.notificationsManager.toastConfig;
  protected readonly dismissToast = this.notificationsManager.dismissToast.bind(this.notificationsManager);
}
