import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AutoFittingsComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { LibraryTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import {
  TakeoffPanelComponent,
  MEPFormTemplateDirective,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockRender, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { LibraryTakeoffDetailComponent } from '../library-takeoff-detail/library-takeoff-detail.component';
import { LibraryTakeoffPanelComponent } from './library-takeoff-panel.component';
import { WbsExtendedSelectionComponent, WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('LibraryTakeoffPanelComponent', () => {
  let featureFlagsApi: FeatureFlagsApi;
  let libraryTakeoffPanelFacade: LibraryTakeoffPanelFacade;
  let stateService: HcuiTakeoffLibraryFeatureStateService;

  beforeEach(async () => {
    libraryTakeoffPanelFacade = MockService(LibraryTakeoffPanelFacade);
    stateService = MockService(HcuiTakeoffLibraryFeatureStateService, {
      currency$: of('USD'),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StoreModule.forRoot({}),

      ],
      declarations: [
        DevExtremeModule,
        LibraryTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(LibraryTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(AutoFittingsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(WbsSelectComponent),
      ],
      providers: [
        { provide: HcuiTakeoffLibraryFeatureStateService, useFactory: () => stateService },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    }).compileComponents();

    TestBed.overrideProvider(LibraryTakeoffPanelFacade, { useFactory: () => libraryTakeoffPanelFacade });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set the current estimates currency as a string', () => {
    const stateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
    stateService.currency$ = of('GBP');
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    const component = fixture.componentInstance;

    let result;
    fixture.detectChanges();

    component.ngOnInit();
    component.currency$.subscribe((currency) => (result = currency));

    expect(result).toEqual('GBP');
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('coreTakeoffFeature.takeoffPanel.takeoffItem');
  });

  describe('Takeoff Details', () => {
    it('should provide the takeoff form to the library details', () => {
      const expectedForm = new FormGroup({});

      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);
      fixture.detectChanges();

      let detailsComponent = fixture.debugElement
        .query(By.directive(LibraryTakeoffDetailComponent))
        .injector.get(LibraryTakeoffDetailComponent);
      expect(detailsComponent.takeoffForm).toBe(expectedForm);
    });
  });

  describe('Automatic Fittings', () => {
    it('should show auto fittings when enabled', () => {
      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = true;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let autoFittingsComponent = fixture.debugElement
        .query(By.directive(AutoFittingsComponent))
        .injector.get(AutoFittingsComponent);
      expect(autoFittingsComponent).not.toBeNull();
    });

    it('should hide auto fittings when disabled', () => {
      const fixture = MockRender(LibraryTakeoffPanelComponent);
      fixture.componentInstance.isAutoFittingsEnabled = false;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective);

      let autoFittingsComponent = fixture.debugElement.query(By.directive(AutoFittingsComponent));
      expect(autoFittingsComponent).toBeNull();
    });
  });

  describe('onTakeoffCommitted()', () => {
    it('should call takeoffComitted()', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      const panelFacade = TestBed.inject(LibraryTakeoffPanelFacade);
      const takeoffCommittedSpy = jest.spyOn(panelFacade, 'takeoffCommitted');
      component.onTakeoffCommitted(annotationGroups);

      expect(takeoffCommittedSpy).toHaveBeenCalled();
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should set the currency', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(HcuiTakeoffLibraryFeatureStateService);
      stateService.currency$ = of(expectedCurrency);
      const fixture = TestBed.createComponent(LibraryTakeoffPanelComponent);
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, {});

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.currency).toBe('USD');
    });
  });
});
