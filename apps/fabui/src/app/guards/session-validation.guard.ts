import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, of, take, timeoutWith } from 'rxjs';
import { FabuiSessionRestoreService } from '../module-services/fabui-session-restore.service';

const SESSION_VALIDATION_TIMEOUT_MS = 5000;

export const canActivateAfterSessionValidation: CanActivateFn = () => {
  const sessionRestore = inject(FabuiSessionRestoreService);
  const router = inject(Router);

  const currentStatus = sessionRestore.getRestoredSessionValidationStatus();

  if (currentStatus === 'not-required' || currentStatus === 'valid') {
    return true;
  }

  if (currentStatus === 'invalid') {
    return router.parseUrl('login');
  }

  return sessionRestore.restoredSessionValidationStatus$.pipe(
    filter((status) => status !== 'pending'),
    take(1),
    map((status) => {
      if (status === 'valid' || status === 'not-required') {
        return true;
      }

      return router.parseUrl('login');
    }),
    timeoutWith(SESSION_VALIDATION_TIMEOUT_MS, of(router.parseUrl('login')))
  );
};
