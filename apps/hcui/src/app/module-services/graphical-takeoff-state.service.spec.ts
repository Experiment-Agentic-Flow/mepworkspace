import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { EstimateLineItemCreationConfig } from '@hcworkspace/takeoff/estimate/model';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('GraphicalTakeoffStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  beforeEach(() => {
    const estimatesFacadeStub = {
      currency$: of('USD'),
      selectedEstimateId$: of('id'),
    };

    const estimateTakeoffFacadeStub = {
      createLineItem(item) {},
      deleteLineItem(itemId: string) {},
      selectedLineItem$: of(),
      isLineItemCreated$: of(),
      isLineItemError$: of(),
      updateLineItemQuantity(itemId: string, quantity: number) {},
      isLineItemQuantityUpdated$: of(false),
      clearSelectedLineItem() {},
      buildLineItem() {},
      updateSelectedAssemblyQuantities() {},
      selectedEstimateIndustry$: EMPTY,
    };

    const annotationsFacade = {
      currentAnnotation$: of(),
      deleteAnnotationGroupByEstimateLineItemId(item) {},
      get flattenedAnnotations$() {
        return of({ objects: [{ id: '1234' }] });
      },
      get annotationGroups$() {
        return of({ objects: [{ id: '1234' }] });
      },
      persistAnnotation(item) {},
      updateAnnotationGroup(annotationGroup: any) {},
      isAnnotationGroupUpdated$: of(false),
      isAnnotationGroupError$: of(false),
      deleteAnnotationGroupById() {},
      cancelTakeoff() {},
      clearActiveCanvasCommand() {},
      createAnnotationGroup(payload: any) {},
    };

    const estimateLineItemService = {
      createEstimateLineItemFromCatalog(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {},
      deleteEstimateLineItems(lineItemIds, estimateLineItemId) {},
      reloadItems() {},
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier) {},
      updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
    };

    const licenseFacadeStub = <any>{
      featureFlagData$: of(),
      isNALicenseFlag: of(false),
      featureAutomaticFittings$: of(),
      featureDevAddTakeoffSaga$: of(),
    };

    const wbsFacadeStub = <any>{
      customerWbsNodes$: of(),
    };

    const mepAuthenticateFacade = <any>{
      userId$: of(),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        GraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ContentViewTypeService, useValue: {} },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsFacade, useValue: {} },
        { provide: SharedDrawingsStateService, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemService },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should call updateSelectedLineItemQuantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.updateSelectedLineItemQuantity(100);

    expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('should create annotation group', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'createAnnotationGroup');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.createAnnotationGroup({ groupId: '1' });

    expect(annotationsFacade.createAnnotationGroup).toHaveBeenCalledWith({ groupId: '1' });
  });

  it('should clear selected line item', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.clearSelectedLineItem();

    expect(estimateTakeoffFacade.clearSelectedLineItem).toHaveBeenCalled();
  });

  it('updateSelectedAssemblyQuantities should call updateSelectedAssemblyQuantities from EstimateTakeoffFacade', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'updateSelectedAssemblyQuantities');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.updateSelectedAssemblyQuantities(6, 7);

    expect(estimateTakeoffFacade.updateSelectedAssemblyQuantities).toHaveBeenCalledWith(6, 7);
  });

  describe('isAssembliesTakeoffEnabled$', () => {
    it('should emit to true if is a North America License and an Electrical estimate', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      licenseFacade.isNALicenseFlag$ = of(true);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      estimatesFacade.selectedEstimateIndustry$ = of(DiscriminatorIndustry.Electrical);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];

      service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    [
      { isNaLicense: true, isFeatureCraftTable: true, estimateIndustry: DiscriminatorIndustry.Mechanical },
      { isNaLicense: true, isFeatureCraftTable: false, estimateIndustry: DiscriminatorIndustry.Mechanical },
      { isNaLicense: true, isFeatureCraftTable: false, estimateIndustry: DiscriminatorIndustry.Electrical },
      { isNaLicense: false, isFeatureCraftTable: true, estimateIndustry: DiscriminatorIndustry.Electrical },
      { isNaLicense: false, isFeatureCraftTable: true, estimateIndustry: DiscriminatorIndustry.Mechanical },
      { isNaLicense: false, isFeatureCraftTable: false, estimateIndustry: DiscriminatorIndustry.Electrical },
      { isNaLicense: false, isFeatureCraftTable: false, estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((value) =>
      it(`should emit false when isNaLicense is ${value.isNaLicense}, isFeatureCraftTable is ${value.isFeatureCraftTable}, and estimateIndustry is ${value.estimateIndustry}`, () => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        licenseFacade.isNALicenseFlag$ = of(value.isNaLicense);
        licenseFacade.featureCraftTableAssembly$ = of(value.isFeatureCraftTable);
        estimatesFacade.selectedEstimateIndustry$ = of(value.estimateIndustry);

        const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
        const result = [];

        service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

        expect(result[0]).toEqual(false);
      })
    );
  });

  it('ngOnDestroy: should set alive to false ', () => {
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

  it('should set annotationGroups$ with the annotationGroups$ from AnnotationsFacade', () => {
    const annotationFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedAnnotationGroups = [
      {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
          },
        ],
      } as AnnotationGroup,
    ];
    spyOnProperty(annotationFacade, 'annotationGroups$').and.returnValue(of(expectedAnnotationGroups));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.annotationGroups$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAnnotationGroups);
  });

  [true, false].forEach((value) =>
    it('should set isDevAddTakeoffSaga$ with the featureDevAddTakeoffSaga$ from LicenseFacade', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevAddTakeoffSaga$ = of(value);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.isDevAddTakeoffSagaEnabled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(value);
    })
  );

  [true, false].forEach((value) =>
    it('should set isAutoFittingsToggled$ with the isAutoFittingsToggled$ from estimateTakeoffFacade', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAutoFittingsToggled$ = of(value);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.isAutoFittingsToggled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(value);
    })
  );

  it('should set selectedLineItem$ with the selectedLineItem$ from EstimateTakeoffFacade', () => {
    const estimateLineItem = {
      catalog: Catalog.Custom,
      estimateId: 'estimateId',
      id: 'id',
    };
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem as EstimateLineItem);

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.selectedLineItem$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(estimateLineItem);
  });

  it('should set userId$ with the userId$ from EstimateTakeoffFacade', () => {
    const userId = 'userId1';

    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of(userId);

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(userId);
  });

  it('should return featureHvacIndustry$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureHvacIndustry$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.hvacIndustryEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$ with licenseFacade.featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevBreadcrumbs$ = of(testcase);
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });
});
