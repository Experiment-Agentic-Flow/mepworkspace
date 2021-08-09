import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryNewComponent } from './summary-new.component';
import { SummaryComponent } from './summary.component';
import { PricedItemsComponent } from '../components/priced-items/priced-items.component';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';

describe('SummaryComponent', () => {
  const stateServiceStub = {
    selectedEstimate$: EMPTY,
    closeContactsPanel() {},
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const confirmationDialogStub: ConfirmationDialog = <any>{
    deleteConfirmation() {},
    quitCreateConfirmation(){}
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [SummaryComponent, MockComponent(SummaryNewComponent), MockComponent(PricedItemsComponent)],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: ConfirmationDialog, useFactory: () => confirmationDialogStub },
        ],
        imports: [RouterTestingModule],
      }).compileComponents();
    })
  );

  it('should show the new summary component estimate version 2', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(<any>{ version: 2 });

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).not.toBeNull();
  });

  it('should not show the new summary component if estimate is not version 2', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(<any>{ version: 1 });

    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const newSummaryComponent = fixture.debugElement.query(By.directive(SummaryNewComponent));
    expect(newSummaryComponent).toBeNull();
  });

  it('should stop the stream after component is destroyed', () => {
    const stateService = TestBed.inject(StateService);
    const selectedEstimateSubject = new BehaviorSubject<any>(undefined);
    stateService.selectedEstimate$ = selectedEstimateSubject.asObservable();

    const fixture = TestBed.createComponent(SummaryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isNewSummary$.subscribe((result) => emits.push(result));

    selectedEstimateSubject.next({ version: 2 });
    fixture.detectChanges();

    fixture.destroy();

    selectedEstimateSubject.next({ version: undefined });
    fixture.detectChanges();

    expect(emits.length).toEqual(1);
  });

  it('should set cannotDeactivate flag when call onCanDeactivateChanged()', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCanDeactivateChanged(true);

    expect(component.cannotDeactivate).toEqual(true);
  });

  describe('canDeactivate', () => {
    it('should return true if cannotDeactivate flag is false', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      const cannotDeactivate = false;
      component.onCanDeactivateChanged(cannotDeactivate);
      fixture.detectChanges();

      const result = component.canDeactivate();

      expect(result).toEqual(true);
    }));

    it('should return true if cannotDeactivate flag is true and discard changes confirmation button is pressed', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const component = fixture.componentInstance;
      const cannotDeactivate = true;
      component.onCanDeactivateChanged(cannotDeactivate);
      fixture.detectChanges();

      const confirmSpy = spyOn(confirmationDialogStub, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(true)});

      const result$ = component.canDeactivate() as Observable<boolean>;
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      result$.subscribe((result) => {
        fixture.detectChanges();
        expect(result).toBeTruthy();
      });
    }));

    it('should return false if cannotDeactivate flag is true and cancel changes confirmation button is pressed', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const component = fixture.componentInstance;
      const cannotDeactivate = true;
      component.onCanDeactivateChanged(cannotDeactivate);
      fixture.detectChanges();

      const confirmSpy = spyOn(confirmationDialogStub, 'quitCreateConfirmation').and.returnValue({afterClosed$: of(false)});

      const result$ = component.canDeactivate() as Observable<boolean>;
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
      result$.subscribe((result) => {
        fixture.detectChanges();
        expect(result).toBeFalsy();
      });
    }));
  });

  it('should set new application navigation observable based on new application feature from state service', (done: DoneFn) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const newNavigationValues = [];

    const fixture = TestBed.createComponent(SummaryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isNewApplicationNavigationEnabled$.subscribe((value) => {
      newNavigationValues.push(value);
      done();
    });

    expect(newNavigationValues.length).toBe(1);
    expect(newNavigationValues[0]).toEqual(true);
  });
});
