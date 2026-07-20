import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable } from 'rxjs';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class OperationToastService {
  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  public toastOnOperationSuccess(operations: {
    [operationKey: string]: { stream$: Observable<any>; translationKey: string; action?: () => void };
  }) {
    for (const operation of Object.values(operations)) {
      operation.stream$.pipe(takeUntilDestroyed()).subscribe(() => {
        if (operation.action) {
          operation.action();
        }
        this.toastService.success(this.translocoService.translate(`${featureScopeName}.${operation.translationKey}`));
      });
    }
  }

  public toastOnOperationFailure(operations: {
    [operationKey: string]: { stream$: Observable<any>; translationKey: string };
  }) {
    for (const operation of Object.values(operations)) {
      operation.stream$.pipe(takeUntilDestroyed()).subscribe(() => {
        this.toastService.error(this.translocoService.translate(`${featureScopeName}.${operation.translationKey}`));
      });
    }
  }
}
