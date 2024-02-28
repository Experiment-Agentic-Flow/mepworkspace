import { isEqual } from 'lodash.isequal';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectEstimateComponent } from './select-estimate.component';
import { MockModule, MockService } from 'ng-mocks';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EMPTY, of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { StateService } from '../../application-services/state.service';

describe('SelectEstimateComponent', () => {
  let component: SelectEstimateComponent;
  let fixture: ComponentFixture<SelectEstimateComponent>;

  beforeEach(async () => {
    const estimateFacade = MockService(HcuiEstimatesFacade);
    estimateFacade.allEstimatesInfo$ = of([
      { id: 'id-1', name: 'First Estimate' },
      { id: 'id-2', name: 'Estimate 2' },
    ] as Estimate[]);

    const stateServiceStub = {
      userId$: EMPTY,
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        MockModule(NgSelectModule),
      ],
      declarations: [SelectEstimateComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacade },
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    spyOn(_localStorage, 'getItem');
    spyOn(_localStorage, 'setItem');
    spyOn(_localStorage, 'removeItem');

    fixture = TestBed.createComponent(SelectEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onEstimateSelectionChanged', () => {
    it('should emit a estimateSelectionChanged event if the estimate selection was changed', () => {
      const event = { id: 'id-1', name: 'First Estimate' };
      const spy = spyOn(component.estimateSelectionChanged, 'emit');

      component.onEstimateSelectionChanged(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onDoNotCopyFromEstimateOptionClicked', () => {
    it('should emit a notCopyFromEstimateOptionClicked event if the Do not copy from Estimate button was clicked', () => {
      const spy = spyOn(component.notCopyFromEstimateOptionClicked, 'emit');

      component.onDoNotCopyFromEstimateOptionClicked();

      expect(spy).toHaveBeenCalled();
    });

    it('should close the dropdown when Do not copy from Estimate button was clicked', () => {
      spyOn(component.estimateSelector, 'close');

      component.onDoNotCopyFromEstimateOptionClicked();

      expect(component.estimateSelector.close).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next and complete on the ngUnsubscribe subject', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.ngUnsubscribe$, 'next');
      spyOn(component.ngUnsubscribe$, 'complete');

      component.ngOnDestroy();

      expect(component.ngUnsubscribe$.next).toHaveBeenCalled();
      expect(component.ngUnsubscribe$.complete).toHaveBeenCalled();
    });
  });

  describe('ngSelect', () => {
    it('should have virtualScroll set to true', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      fixture.detectChanges();

      const selectElement = fixture.debugElement.query(By.css('#copyEstimate')).nativeElement as HTMLElement;

      expect(selectElement.getAttribute('ng-reflect-virtual-scroll')).toEqual('true');
    });

    it('should have searchable set to true', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      fixture.detectChanges();

      const selectElement = fixture.debugElement.query(By.css('#copyEstimate')).nativeElement as HTMLElement;

      expect(selectElement.getAttribute('ng-reflect-searchable')).toEqual('true');
    });

    it('should have multiple set to false', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      fixture.detectChanges();

      const selectElement = fixture.debugElement.query(By.css('#copyEstimate')).nativeElement as HTMLElement;

      expect(selectElement.getAttribute('ng-reflect-multiple')).toEqual('false');
    });

    it('should have clearable set to false', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      fixture.detectChanges();

      const selectElement = fixture.debugElement.query(By.css('#copyEstimate')).nativeElement as HTMLElement;

      expect(selectElement.getAttribute('ng-reflect-clearable')).toEqual('false');
    });
  });

  describe('ngOnChanges', () => {
    it('should sort all estimates alphabetically by name', () => {
      const expectedEstimates = [
        { id: 'id-2', name: 'Estimate 2' },
        { id: 'id-1', name: 'First Estimate' },
      ] as Estimate[];

      component.ngOnChanges();

      expect(component.allEstimates).not.toBeNull();
      expect(component.allEstimates).toEqual(expectedEstimates);
    });

    it('should put name from all estimates for selectedEstimateForCopy', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const userId = 'userId1';
      stateServiceStub.userId$ = of(userId);
      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy).withArgs('lastDuplicateEstimateId-userId1').and.returnValue('id-1');

      component.selectedEstimateForCopy = { id: 'id-1', name: undefined };

      component.ngOnChanges();

      expect(component.selectedEstimateForCopy.name).toEqual('First Estimate');
    });

    [
      undefined,
      null,
    ].forEach((selectedEstimateName) => {
      it('should remove last duplicate estimate id from localstorage if is not on all estimates', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = spyOn(translateService, 'translateObject')
          .withArgs('mepEstimates.estimates.doNotCopy' as any)
          .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
        const stateServiceStub = TestBed.inject(StateService);
        const userId = 'userId1';
        stateServiceStub.userId$ = of(userId);
        const _localStorage = Object.getPrototypeOf(localStorage);
        (_localStorage.getItem as jasmine.Spy)
          .withArgs('lastDuplicateEstimateId-userId1')
          .and.returnValue('id-not-in-all-estimates');

        component.userId = userId;
        component.selectedEstimateForCopy = { id: 'id-not-in-all-estimates', name: selectedEstimateName };

        component.ngOnChanges();

        expect(window.localStorage.removeItem).toHaveBeenCalledWith('lastDuplicateEstimateId-userId1');
        expect(translateSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('emit a estimateSelectionChanged event if the last duplicate estimate id from localstorage is not on all estimates', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translateObject')
        .withArgs('mepEstimates.estimates.doNotCopy' as any)
        .and.returnValue({ doNotCopy: 'Do not copy from Estimate' } as any);
      const spy = spyOn(component.estimateSelectionChanged, 'emit');
      const stateServiceStub = TestBed.inject(StateService);
      const userId = 'userId1';
      stateServiceStub.userId$ = of(userId);
      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jasmine.Spy)
        .withArgs('lastDuplicateEstimateId-userId1')
        .and.returnValue('id-not-in-all-estimates');

      component.userId = userId;
      component.selectedEstimateForCopy = { id: 'id-not-in-all-estimates', name: undefined };

      component.ngOnChanges();

      expect(spy).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledTimes(1);
    });

    it(`should set stateUserId`, () => {
      const stateServiceStub = TestBed.inject(StateService);
      const userId = 'userId1';
      stateServiceStub.userId$ = of(userId);
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      const component = fixture.componentInstance;

      component.ngOnChanges();

      expect(component.userId).toEqual(userId);
    });
  });
});
