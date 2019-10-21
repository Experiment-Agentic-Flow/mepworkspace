import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DupestimateComponent } from './dupestimate.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DuplicateEstimateViewModel, EstimatesFacade, PersistConfigService, Estimate, Currency } from '@hcworkspace/persist';
import { of, BehaviorSubject } from 'rxjs';
import { Store } from '@ngrx/store';
import { hot } from 'jasmine-marbles';

describe('DupestimateComponent', () => {
  let component: DupestimateComponent;
  let fixture: ComponentFixture<DupestimateComponent>;

  beforeEach(async(() => {
    const storeStub = {
      select() { return of(); },
      pipe() { },
      dispatch() { }
    }
    const estimateFacadeStub = {
      allEstimates$: of([]),
      loaded$: of(),
      get estimateDuplicatePopupVisibleStatus$() {return of (false);},
      createEstimate: () => { },
      editEstimate: () => { }
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
      declarations: [DupestimateComponent],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: Store, useFactory: () => storeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit on submit', () => {
    spyOn(component.duplicateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a');
    component.duplicateForm = <any>{ instance: { resetValues() { }, validate() { return { isValid: true } } } };

    component.onFormSubmit({ preventDefault() { } });
    fixture.detectChanges();
    expect(component.duplicateComplete.emit).toHaveBeenCalled();
  })

  it('shouid emit on cancel', () => {
    spyOn(component.duplicateComplete, 'emit');
    component.model = new DuplicateEstimateViewModel('a');
    component.duplicateForm = <any>{ instance: { resetValues() { }, validate() { return { isValid: true } } } };

    component.onCancel();
    fixture.detectChanges();
    expect(component.duplicateComplete.emit).toHaveBeenCalled();
  })

  it('should validate CallBack Estimate name Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'def',
      isDeleted: false,
      projectId: '',
      estimateid: 'string',   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub = TestBed.get(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateNameNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));

  it('should validate CallBack EstimateId Not Taken', async(() => {
    const est: Estimate = {
      id: 'abc',
      name: 'string',
      isDeleted: false,
      projectId: '',
      estimateid: 'string',   // the end user creates this value, it's for their use only and is not to be confused with a hcui identifier
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD
    };

    const allEstimates = [est];

    component.alive = true;
    const facadeStub = TestBed.get(EstimatesFacade);

    const loadedHot = hot('-a', { a: true });
    spyOn(facadeStub, 'loaded$').and.returnValue(loadedHot);

    const estimatesHot = hot('-a', { a: allEstimates });
    spyOn(facadeStub, 'allEstimates$').and.returnValue(estimatesHot);

    const res = component.validateCallBackEstimateIdNotTaken({ isValid: true, value: 'ekp' });
    fixture.detectChanges();
    expect(res).toBeTruthy();
  }));

  it('should display warning label when labour units are MCAA Labour and MCAA token has expired', () => {
    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;

    component.mcaaToken$ = new BehaviorSubject<string>('test-token');
    component.mcaaExpired$ = new BehaviorSubject<boolean>(true);
    fixture.detectChanges();

    //!!!TODO: Also check for MCAA Labour units
    //!!!TODO: Also check that the checkbox is disabled

    const mcaaTokenExpiredLabel = fixture.debugElement.nativeElement.querySelector("[data-test='mcaa-token-expired']");
    expect(mcaaTokenExpiredLabel).toBeDefined();
  });
});