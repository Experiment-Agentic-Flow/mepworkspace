import { inject, Injectable, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";

@Injectable({
  providedIn: 'root',
})
export class BulkEditDeviceQpProviderService {

  readonly showOcpd = signal(true);
  readonly showRcd = signal(true);
  readonly showAfdd = signal(true);

  private readonly route = inject(ActivatedRoute);

  constructor() {
    this.route.queryParams
      .pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.showOcpd.set(params['showOcpd'] !== 'false');
        this.showRcd.set(params['showRcd'] !== 'false');
        this.showAfdd.set(params['showAfdd'] !== 'false');
      });
  }
}