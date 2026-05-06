import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';

import { IconModeService } from '../services/icon-mode.service';

/**
 * Optional: syncs a single `modus-wc-icon` when the icon mode changes.
 * The app also applies a document-wide bridge from {@link IconModeService}, so this directive
 * is not required on each host; it is safe to add for tests or isolated stories.
 */
@Directive({
  standalone: true,
  // eslint-disable-next-line @angular-eslint/directive-selector -- Host is `modus-wc-icon`; templates stay unchanged.
  selector: 'modus-wc-icon',
})
export class IconModeDirective implements OnInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly iconMode = inject(IconModeService);
  private sub = new Subscription();

  ngOnInit(): void {
    this.sub.add(
      this.iconMode.observeMode().subscribe(() => {
        this.iconMode.syncHost(this.host.nativeElement);
      }),
    );
    this.iconMode.syncHost(this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
