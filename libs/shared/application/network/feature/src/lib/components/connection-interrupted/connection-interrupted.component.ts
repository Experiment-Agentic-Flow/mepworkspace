import { CommonModule } from '@angular/common';
import { Component, computed, effect, ElementRef, input, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { NetworkService } from '../../services/network.service';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

@Component({
    selector: 'mep-connection-interrupted',
    standalone: true,
    templateUrl: './connection-interrupted.component.html',
    styleUrl: './connection-interrupted.component.scss',
    imports: [CommonModule, TranslocoDirective],
    providers: [
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        },
    ]
})
export class ConnectionInterruptedComponent {
  @ViewChild('dialog', { static: true }) dialogElementRef: ElementRef<HTMLDialogElement> | undefined;

  readonly additionalMessage = input<string | null>(null);

  message = computed(() => {
    const networkDisconnected = this.networkService.disconnected();

    if (networkDisconnected) {
      return this.translocoService.translate(`${featureScopeName}.connectionInterrupted.networkOfflineMessage`);
    }

    return this.additionalMessage();
  });

  constructor(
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
