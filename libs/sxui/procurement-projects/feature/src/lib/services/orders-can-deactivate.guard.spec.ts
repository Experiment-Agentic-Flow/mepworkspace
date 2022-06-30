import { EMPTY, Observable, of } from 'rxjs';
import { TestBed, inject } from '@angular/core/testing';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';

import { OrdersComponent } from '../containers/orders/orders.component';
import { OrdersCanDeactivateGuard } from './orders-can-deactivate.guard';

describe('OrdersCanDeactivateGuard', () => {
  let mockConfirmationDialog: ConfirmationDialog;

  beforeEach(() => {
    mockConfirmationDialog = MockService(ConfirmationDialog, {
      customOkConfirmation: () => ({
        afterClosed$: EMPTY,
      }),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        OrdersCanDeactivateGuard,
        { provide: ConfirmationDialog, useFactory: () => mockConfirmationDialog },
        { provide: OrdersComponent, useFactory: () => MockComponent(OrdersComponent) },
      ],
    });
  });

  it('should be created', inject([OrdersCanDeactivateGuard], (guard: OrdersCanDeactivateGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should allow deactivation if the associated component has no unsaved changes', inject(
    [OrdersCanDeactivateGuard],
    (guard: OrdersCanDeactivateGuard) => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = false;

      const emits = [];
      (guard.canDeactivate(ordersComponent, null, null, null) as Observable<boolean>).subscribe((allowNav) =>
        emits.push(allowNav)
      );

      expect(emits[0]).toBeTruthy();
    }
  ));

  it('should prevent deactivation if the associated component has unsaved changes', inject(
    [OrdersCanDeactivateGuard],
    (guard: OrdersCanDeactivateGuard) => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = true;

      const emits = [];
      (guard.canDeactivate(ordersComponent, null, null, null) as Observable<boolean>).subscribe((allowNav) =>
        emits.push(allowNav)
      );

      expect(emits[0]).toBeFalsy();
    }
  ));

  it('should allow deactivation if the associated component has unsaved changes but the user opts to proceed', inject(
    [OrdersCanDeactivateGuard],
    (guard: OrdersCanDeactivateGuard) => {
      spyOn(mockConfirmationDialog, 'customOkConfirmation').and.returnValue({
        afterClosed$: of(true),
      });

      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = true;

      const emits = [];
      (guard.canDeactivate(ordersComponent, null, null, null) as Observable<boolean>).subscribe((allowNav) =>
        emits.push(allowNav)
      );

      expect(emits[0]).toBeTruthy();
    }
  ));
});
