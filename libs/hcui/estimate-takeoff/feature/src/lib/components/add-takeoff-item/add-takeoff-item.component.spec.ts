import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { TakeoffItemQuantityComponent, TakeoffPricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockPipe } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AddTakeoffItemComponent } from './add-takeoff-item.component';

describe('AddTakeoffItemComponent', () => {
  let component: AddTakeoffItemComponent;
  let fixture: ComponentFixture<AddTakeoffItemComponent>;

  const contentSearchServiceStub = <any>{
    events: {
      get searchItemAdded$() {
        return EMPTY;
      }
    }
  };

  const estimateTakeoffStateServiceStub = <any>{
    get region$() {
      return EMPTY;
    }
  };

  const estimateTakeoffFacadeStub = <any>{
    isAddTakeoffItemSliderOpened$: of(),
    toggleAddTakeoffItemSlider() {}
  };

  const translocoPipeStub = <any>{ transform() {} };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        AddTakeoffItemComponent,
        MockComponent(TakeoffItemQuantityComponent),
        MockComponent(TakeoffPricingLaborComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform())
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => estimateTakeoffStateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddTakeoffItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should toggle the slider when an item is emitted from search', () => {
    const contentSearchService = TestBed.inject(ContentSearchService);
    const addItemSubject = new Subject();
    spyOnProperty(contentSearchService.events, 'searchItemAdded$').and.returnValue(addItemSubject.asObservable());

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const estimateTakeoffStateService = TestBed.inject(StateService);
    spyOnProperty(estimateTakeoffStateService, 'region$').and.returnValue(of('UK'));

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    addItemSubject.next({});
    fixture.detectChanges();

    expect(toggleSpy).toHaveBeenCalled();
    expect(component.region).toEqual('UK');
  });

  it("should update the price and labor when it's emited", () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onQuantityEdited(1);

    expect(component.priceLabor.price.quantity).toEqual(1);
    expect(component.priceLabor.labor.quantity).toEqual(1);
  });

  it('should close the slider when the form is submitted', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onQuantitySubmitted(1);

    expect(component.estimateLineItem.quantity).toEqual(1);
    expect(toggleSpy).toHaveBeenCalledWith(false);
  });

  it('should close the slider when the form is canceled', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const toggleSpy = spyOn(estimateTakeoffFacade, 'toggleAddTakeoffItemSlider').and.callFake(() => {});

    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelForm();

    expect(toggleSpy).toHaveBeenCalledWith(false);
  });

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(AddTakeoffItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });
});
