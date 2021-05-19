import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SummaryNewComponent } from './summary-new.component';
import { SummaryComponent } from './summary.component';
import * as dialog from 'devextreme/ui/dialog';
import { using } from 'jasmine-test-cases';

describe('SummaryComponent', () => {
  const stateServiceStub = {
    selectedEstimate$: EMPTY,
    closeContactsPanel() {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() { },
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

  
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [SummaryComponent, MockComponent(SummaryNewComponent)],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TranslocoService, useFactory: () => translocoServiceStub }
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

    selectedEstimateSubject.next({version: undefined});
    fixture.detectChanges();

    expect(emits.length).toEqual(1);
  });

  it('should set isContactsPanelFormChanged flag when call onContactsPanelFormChanged()', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onContactsPanelFormChanged(true);

    expect(component.isContactsPanelFormChanged).toEqual(true);
  })

  it('should set the pricedItemsComponent when call onActivate', () => {
    const pricedItemsComponent = { isContactsPanelFormChanged: true };
    const fixture = TestBed.createComponent(SummaryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    
    component.onActivate(pricedItemsComponent);

    expect(component.pricedItemsComponent).toEqual(<any>pricedItemsComponent);
  })

  describe('canDeactivate', () => {
    using.cases(
      [{ isContactsPanelFormChanged: false}], [null]
    ).it('should return true if there are no contacts panel changes coming from PricedItemsComponent', (pricedItemsComponent) => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      component.pricedItemsComponent = <any>pricedItemsComponent;
      fixture.detectChanges();

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    it('should return true if there are changes on the form and discard changes is accepted', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      const formChanged = { isChangedForm: true };
      component.onContactsPanelFormChanged(formChanged);
      fixture.detectChanges();
      
      const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
        show() {
          return Promise.resolve(true);
        },
      });

      const result$ = component.canDeactivate() as Observable<boolean>;
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeTruthy();
        });
      })
    );

    it('should return false if there are changes on the form and cancel discard changes', fakeAsync(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      const formChanged = { isChangedForm: true };
      component.onContactsPanelFormChanged(formChanged);
      fixture.detectChanges();
        const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
          show() {
            return Promise.resolve(false);
          },
      });

      const result$ = component.canDeactivate() as Observable<boolean>;
      tick(1000);

      expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      })
    );
  });
});
