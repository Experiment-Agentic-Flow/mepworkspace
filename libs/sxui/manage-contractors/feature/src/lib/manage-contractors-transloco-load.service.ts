import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { filter, mapTo, switchMap, take, tap } from 'rxjs/operators';
import { featureScopeName } from './transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class ManageContractorsTranslocoLoadService {
  constructor(private translocoService: TranslocoService) {}

  isTranslationLoaded$ = this.translocoService.selectTranslation().pipe(
    switchMap((translation) => {
      console.log('translation:: ',translation);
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
