import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TakeoffAuditTrailComponent } from './takeoff-audit-trail.component';
import { TakeoffAuditTrailGridComponent } from '../takeoff-audit-trail-grid/takeoff-audit-trail-grid.component';
import { TakeoffAuditTrailAttachmentsComponent } from '@hcworkspace/hcui/takeoff/ui';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';

describe('TakeoffAuditTrailComponent', () => {
  let component: TakeoffAuditTrailComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailComponent>;

  const estimateTakeoffStateServiceStub: StateService = <any>{
    get currency$() {
      return of();
    },
    get selectedEstimateId$() {
      return of('test');
    },
    get accessToken$() {
      return of('testToken');
    },
    toggleAttachmentsSlider() {},
  };

  const estimateItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffAuditTrailComponent,
        MockComponent(TakeoffAuditTrailGridComponent),
        MockComponent(TakeoffAuditTrailAttachmentsComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: estimateTakeoffStateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set alive to false when ngOnDestroy() is called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;

    component.ngOnDestroy();
    fixture.detectChanges();

    expect(component.alive).toBeFalsy();
  });

  it('should call getDataSourceConfiguration on ngOnInit() with specified filterOptions', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const estimateId = '12231-544324';
    const accessToken = '0000545452';
    spyOnProperty(stateService, 'selectedEstimateId$').and.returnValue(of(estimateId));
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const getDataSourceConfigurationSpy = spyOn(estimateLineItemService, 'getDataSourceConfiguration');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);

    const expectedRequestOptions = {
      authorizationToken: accessToken,
      filterOptions: {
        estimateId: estimateId,
      },
    };
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(component.auditTrail, expectedRequestOptions);
  });

  describe('onRemoveRow', () => {
    it('should emit removeRow event with the estimateLineitem', () => {
      const eventMock = <any>{
        id: '123456',
        itemDescription: 'Test description',
      };

      const removeRowSpy = spyOn(component.removeRow, 'emit');
      component.onRemoveRow(eventMock);

      fixture.detectChanges();

      expect(removeRowSpy).toHaveBeenCalledWith(eventMock);
    });
  });

  it('should set the top position and height of takeoff audit trail attachments slider panel when the new application navigation is not enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    const takeoffAuditTrailAttachmentsComponent = fixture.debugElement
      .query(By.directive(TakeoffAuditTrailAttachmentsComponent))
      .injector.get(TakeoffAuditTrailAttachmentsComponent);

    expect(takeoffAuditTrailAttachmentsComponent.panelHeight).toEqual('calc(100% - 49px)');
    expect(takeoffAuditTrailAttachmentsComponent.panelTopPosition).toEqual('49px');
  });

  it('should set the top position and height of takeoff audit trail attachments slider panel when the new application navigation is enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    fixture.detectChanges();

    const takeoffAuditTrailAttachmentsComponent = fixture.debugElement
      .query(By.directive(TakeoffAuditTrailAttachmentsComponent))
      .injector.get(TakeoffAuditTrailAttachmentsComponent);

    expect(takeoffAuditTrailAttachmentsComponent.panelHeight).toEqual('calc(100% - 39px)');
    expect(takeoffAuditTrailAttachmentsComponent.panelTopPosition).toEqual('39px');
  });

  it('should open the takeoff audit trail attachments slider panel when onShowAttachments is called', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onShowAttachments(null);

    expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(true);
  });

  it('should hide the takeoff audit trail attachments slider panel when onCancelForm is called', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelForm();

    expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('should hide the takeoff audit trail attachments slider panel when ngOnDestroy is called', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleAttachmentsSliderSpy = spyOn(stateService, 'toggleAttachmentsSlider');

    const fixture = TestBed.createComponent(TakeoffAuditTrailComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(toggleAttachmentsSliderSpy).toHaveBeenCalledWith(false);
  });
});
