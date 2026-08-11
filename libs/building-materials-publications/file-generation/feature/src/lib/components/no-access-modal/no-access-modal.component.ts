import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  ElementRef,
  HostListener,
  inject,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AccessManagerService } from '../../services';

@Component({
  selector: 'mep-no-access-modal',
  templateUrl: './no-access-modal.component.html',
  styleUrls: ['./no-access-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class NoAccessModalComponent {
  @ViewChild('modalElement') modalElement: ElementRef<HTMLElement>;

  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly accessManagerService = inject(AccessManagerService);

  private readonly forbiddenAccess = toSignal(this.accessManagerService.isAppForbiddenAccess$, { initialValue: false });

  protected readonly userEmail = this.mepAuthenticateFacade.userEmail;

  constructor() {
    effect(() => {
      if (this.forbiddenAccess()) {
        this.showModal();
      }
    });
  }

  @HostListener('window:keydown.escape', ['$event'])
  onEscape(event: Event) {
    event.preventDefault();
  }

  logOut(): void {
    this.mepAuthenticateFacade.logout();
  }

  showModal(): void {
    if (!this.modalElement) {
      return;
    }

    const dialog = this.modalElement.nativeElement.firstElementChild as HTMLDialogElement;
    dialog.showModal();
  }
}
