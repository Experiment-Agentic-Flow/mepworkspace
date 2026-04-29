import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { filter, mapTo, switchMap, take } from 'rxjs/operators';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class IntegratedDistributorsTranslocoLoadService {
  constructor(private translocoService: TranslocoService) {}

  isTranslationLoaded$ = this.translocoService.selectTranslation().pipe(
    switchMap((translation) => {
      if (Object.keys(translation).some((key) => key.substring(0, key.indexOf('.')) === featureScopeName)) {
        return of(true);
      } else {
        return this.translocoService.events$.pipe(
          filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
          mapTo(true)
        );
      }
    }),
    take(1)
  );
}
