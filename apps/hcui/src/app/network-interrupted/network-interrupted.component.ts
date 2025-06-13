import { Component, effect, ElementRef, ViewChild } from '@angular/core';
import { NetworkService } from '@hcworkspace/shared/utilities/network';
import { TranslocoDirective } from '@ngneat/transloco';

@Component({
  selector: 'mep-network-interrupted',
  standalone: true,
  imports: [TranslocoDirective],
  templateUrl: './network-interrupted.component.html',
  styleUrl: './network-interrupted.component.scss',
})
export class NetworkInterruptedComponent {
  @ViewChild('dialog', { static: true }) dialogElementRef: ElementRef<HTMLDialogElement>;

  constructor(networkService: NetworkService) {
    effect(() => {
      const networkDisconnected = networkService.disconnected();

      if (networkDisconnected) {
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
