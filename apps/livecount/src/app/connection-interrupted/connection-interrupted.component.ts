import { ChangeDetectionStrategy, Component, effect, ElementRef, ViewChild } from '@angular/core';
import { TranslocoDirective } from '@ngneat/transloco';
import { NotificationsFacade } from '../+state/notifications/notifications.facade';

@Component({
  selector: 'livecount-connection-interrupted',
  standalone: true,
  imports: [TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog (keydown)="onInputKeydown($event)" *transloco="let t; read: 'connectionInterrupted'">
      <div>
        <i class="modus-icons">warning</i>
        <h4>{{ t('title') }}</h4>
        <p [innerHTML]="t('message')"></p>
      </div>
    </dialog>
  `,
  styleUrl: './connection-interrupted.component.scss',
})
export class ConnectionInterruptedComponent {
  @ViewChild('dialog', { static: true }) dialogElementRef: ElementRef<HTMLDialogElement>;

  constructor(notificationsFacade: NotificationsFacade) {
    effect(() => {
      if (notificationsFacade.disconnected()) {
        this.dialogElementRef?.nativeElement.showModal();
      } else {
        this.dialogElementRef?.nativeElement.close();
      }
    });
  }

  onInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
    }
  }
}
