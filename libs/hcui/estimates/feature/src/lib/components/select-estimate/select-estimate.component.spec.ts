import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SelectEstimateComponent } from './select-estimate.component';
import { provideNgReflectAttributes, provideZoneChangeDetection } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('SelectEstimateComponent', () => {
  let component: SelectEstimateComponent;
  let fixture: ComponentFixture<SelectEstimateComponent>;

  beforeEach(async () => {
    const estimateFacade = MockService(HcuiEstimatesFacade);
    estimateFacade.allEstimatesInfo$ = of([
      { id: 'id-1', name: 'First Estimate' },
      { id: 'id-2', name: 'Estimate 2' },
    ] as Estimate[]);
    
    const authenticateApiStub = {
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
        NgSelectModule,
      ],
      declarations: [SelectEstimateComponent],
      providers: [
        { provide: AuthenticateApi, useFactory: () => authenticateApiStub},
        { provide: HcuiEstimatesFacade, useFactory: () => estimateFacade },
        provideNgReflectAttributes(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    jest.spyOn(_localStorage, 'getItem');
    jest.spyOn(_localStorage, 'setItem');
    jest.spyOn(_localStorage, 'removeItem');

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
      const spy = jest.spyOn(component.estimateSelectionChanged, 'emit');

      component.onEstimateSelectionChanged(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onDoNotCopyFromEstimateOptionClicked', () => {
    it('should emit a notCopyFromEstimateOptionClicked event if the Do not copy from Estimate button was clicked', () => {
      const spy = jest.spyOn(component.notCopyFromEstimateOptionClicked, 'emit');

      component.onDoNotCopyFromEstimateOptionClicked();

      expect(spy).toHaveBeenCalled();
    });

    it('should close the dropdown when Do not copy from Estimate button was clicked', () => {
      jest.spyOn(component.estimateSelector, 'close');

      component.onDoNotCopyFromEstimateOptionClicked();

      expect(component.estimateSelector.close).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call next and complete on the ngUnsubscribe subject', () => {
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      jest.spyOn(component.ngUnsubscribe$, 'next');
      jest.spyOn(component.ngUnsubscribe$, 'complete');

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

    it('should put name from all estimates for selectedTemplateEstimate', () => {
      const authenticateApiStub = TestBed.inject(AuthenticateApi);
      const userId = 'userId1';
      authenticateApiStub.userId$ = of(userId);
      const _localStorage = Object.getPrototypeOf(localStorage);
      jest.spyOn(_localStorage, 'getItem').mockImplementation((key: string) => {
        if (key === 'lastCreatedEstimateId-userId1') {
          return 'id-1';
        }
        return null;
      });

      component.selectedTemplateEstimate = { id: 'id-1', name: undefined } as EstimateInfo;

      component.ngOnChanges();

      expect(component.selectedTemplateEstimate.name).toEqual('First Estimate');
    });

    [undefined, null].forEach((selectedEstimateName) => {
      it('should remove last created estimate id from localstorage if is not on all estimates', () => {
        const translateService = TestBed.inject(TranslocoService);
        const translateSpy = jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
          if ((key as string) === 'mepEstimates.estimates.doNotCopy') {
            return { doNotCopy: 'Do not copy from Estimate' } as any;
          }
          return {} as any;
        });
        const authenticateApiStub = TestBed.inject(AuthenticateApi);
        const userId = 'userId1';
        authenticateApiStub.userId$ = of(userId);
        const _localStorage = Object.getPrototypeOf(localStorage);
        jest.spyOn(_localStorage, 'getItem').mockImplementation((key: string) => {
          if (key === 'lastCreatedEstimateId-userId1') {
            return 'id-not-in-all-estimates';
          }
          return null;
        });

        component.userId = userId;
        component.selectedTemplateEstimate = {
          id: 'id-not-in-all-estimates',
          name: selectedEstimateName,
        } as EstimateInfo;

        component.ngOnChanges();

        expect(window.localStorage.removeItem).toHaveBeenCalledWith('lastCreatedEstimateId-userId1');
        expect(translateSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('emit a estimateSelectionChanged event if the last created estimate id from localstorage is not on all estimates', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translateObject').mockImplementation((key: unknown) => {
        if ((key as string) === 'mepEstimates.estimates.doNotCopy') {
          return { doNotCopy: 'Do not copy from Estimate' } as any;
        }
        return {} as any;
      });
      const spy = jest.spyOn(component.estimateSelectionChanged, 'emit');
      const authenticateApiStub = TestBed.inject(AuthenticateApi);
      const userId = 'userId1';
      authenticateApiStub.userId$ = of(userId);

      component.userId = userId;
      component.selectedTemplateEstimate = { id: 'id-not-in-all-estimates', name: undefined } as EstimateInfo;

      component.ngOnChanges();

      expect(spy).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledTimes(1);
    });

    it(`should set stateUserId`, () => {
      const authenticateApiStub = TestBed.inject(AuthenticateApi);
      const userId = 'userId1';
      authenticateApiStub.userId$ = of(userId);
      const fixture = TestBed.createComponent(SelectEstimateComponent);
      const component = fixture.componentInstance;

      component.ngOnChanges();

      expect(component.userId).toEqual(userId);
    });
  });
});
