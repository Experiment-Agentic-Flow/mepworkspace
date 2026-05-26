import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { ModusComponentName, ModusPreloadService } from './modus-preload.service';

@Injectable({ providedIn: 'root' })
export class ModusRoutePreloadService {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly modusPreloadService = inject(ModusPreloadService);

  init(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map(() => this.router.routerState.snapshot.root),
        map((route) => this.findModusPreload(route)),
        filter(
          (components): components is ReadonlyArray<ModusComponentName> =>
            Array.isArray(components) && components.length > 0
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((components) => {
        void this.modusPreloadService.preload(components).catch(() => undefined);
      });
  }

  private findModusPreload(
    route: ActivatedRouteSnapshot
  ): ReadonlyArray<ModusComponentName> | undefined {
    let current: ActivatedRouteSnapshot | null = route;
    let lastWithData: ActivatedRouteSnapshot | null = null;

    while (current) {
      if (current.data?.['modusPreload']) {
        lastWithData = current;
      }
      current = current.firstChild ?? null;
    }

    return lastWithData?.data?.['modusPreload'] as
      | ReadonlyArray<ModusComponentName>
      | undefined;
  }
}
