import { Injectable } from '@angular/core';
import { CanDeactivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { OrdersComponent } from '../containers/orders/orders.component';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class OrdersCanDeactivateGuard implements CanDeactivate<OrdersComponent> {
  constructor(private confirmationDialog: ConfirmationDialog, private translocoService: TranslocoService) {}

  canDeactivate(
    component: OrdersComponent,
    currentRoute: ActivatedRouteSnapshot,
    currentState: RouterStateSnapshot,
    nextState?: RouterStateSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    if (component.hasUnsavedChanges) {
      const translationKey = `${featureScopeName}.projectDetails.orders.unsavedChangesWarningDialog.`;
      const dialogRef = this.confirmationDialog.customOkConfirmation(
        this.translocoService.translateObject(translationKey + 'title'),
        this.translocoService.translateObject(translationKey + 'message'),
        this.translocoService.translateObject(translationKey + 'continue'),
        this.translocoService.translateObject(translationKey + 'cancel')
      );
      return dialogRef.afterClosed$;
    }
    return of(true);
  }
}
