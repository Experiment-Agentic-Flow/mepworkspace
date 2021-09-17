import { NewestimateComponent } from '../newestimate/newestimate.component';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateComponent } from './create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('CreateComponent', () => {
  let component: CreateComponent;
  let fixture: ComponentFixture<CreateComponent>;
  let estimateFacadeStub: EstimatesFacade;

      estimateFacadeStub = <any>{
        get searchItemStatus$() {return of (false);},
        setEstimateCreatePopupVisibleStatus: () => {}
      };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule],
      declarations: [CreateComponent, MockComponent(NewestimateComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: EstimatesFacade, useValue: estimateFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set popup visible false', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateCreated();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEstimatePopupVisible$).toBeUndefined();
  });

  it('should set popup visible false on cancel', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(false);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.onEstimateSaveCanceled();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEstimatePopupVisible$).toBeUndefined();
  });

  it('should set popup visible true on create', () => {
    const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
    service.estimateCreatePopupVisibleStatus$ = of(true);
    const setItemSpy = spyOn(service, 'setEstimateCreatePopupVisibleStatus');

    component.createEstimate();
    expect(setItemSpy).toHaveBeenCalled();
    expect(component.isEstimatePopupVisible$).toBeDefined();

    let isVisible = false;
    component.isEstimatePopupVisible$.subscribe(data => (isVisible = data));
    expect(isVisible).toBeTruthy();
  });
});
