import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, ViewChild } from '@angular/core';
import { NetworkService } from '@hcworkspace/shared/utilities/network';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { NotificationsFacade } from '../+state/notifications/notifications.facade';

@Component({
  selector: 'livecount-connection-interrupted',
  standalone: true,
  imports: [TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog (keydown)="onInputKeydown($event)">
      <div *transloco="let t; read: 'connectionInterrupted'">
        <i class="modus-icons">warning</i>
        <h4>{{ t('title') }}</h4>
        <p [innerHTML]="message()"></p>
      </div>
    </dialog>
  `,
  styleUrl: './connection-interrupted.component.scss',
})
export class ConnectionInterruptedComponent {
  @ViewChild('dialog', { static: true }) dialogElementRef: ElementRef<HTMLDialogElement>;

  message = computed(() => {
    const signalRDisconnected = this.notificationsFacade.disconnected();
    const networkDisconnected = this.networkService.disconnected();

    if (signalRDisconnected || networkDisconnected) {
      return this.translocoService.translate(
        networkDisconnected ? 'connectionInterrupted.networkOfflineMessage' : 'connectionInterrupted.message'
      );
    }

    return '';
  });

  constructor(
    private notificationsFacade: NotificationsFacade,
    private networkService: NetworkService,
    private translocoService: TranslocoService
  ) {
    effect(() => {
      if (this.message()) {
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
