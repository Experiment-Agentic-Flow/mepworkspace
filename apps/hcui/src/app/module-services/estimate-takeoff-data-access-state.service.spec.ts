import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import {
  AutomaticFittingsFacade,
  AutomaticFittingsToggleFacade,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimateTakeoffDataAccessStateService } from './estimate-takeoff-data-access-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('EstimateTakeoffDataAccessStateService', () => {
  let estimatesFacade: HcuiEstimatesFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let annotationsFacade: AnnotationsFacade;
  let automaticFittingsToggleFacade: AutomaticFittingsToggleFacade;
  let automaticFittingsFacade: AutomaticFittingsFacade;

  beforeEach(() => {
    estimatesFacade = MockService(HcuiEstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      token$: EMPTY,
    });

    featureFlagsApi = MockService(FeatureFlagsApi);

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.currentAnnotation$ = EMPTY;

    automaticFittingsFacade = MockService(AutomaticFittingsFacade);
    spyOnAllFunctions(automaticFittingsFacade);

    automaticFittingsToggleFacade = MockService(AutomaticFittingsToggleFacade);

    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffDataAccessStateService,
        { provide: HcuiEstimatesFacade, useValue: estimatesFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutomaticFittingsToggleFacade, useValue: automaticFittingsToggleFacade },
        { provide: AutomaticFittingsFacade, useValue: automaticFittingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
    expect(service).toBeTruthy();
  });

  describe('initializations', () => {
    it('should set selectedEstimateId$ with the selectedEstimateId$ from HcuiEstimatesFacade', () => {
      const hcuiEstimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      hcuiEstimatesFacade.selectedEstimateId$ = of('1');

      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      let result = '0';
      service.selectedEstimateId$.subscribe((selectedEstimateId) => (result = selectedEstimateId));

      expect(result).toEqual('1');
    });

    it('should set accessToken$ with then token$ from MepAuthenticateFacade', () => {
      const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.token$ = of('token');

      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      let result = '';
      service.accessToken$.subscribe((accessToken) => (result = accessToken));

      expect(result).toEqual('token');
    });

    it('should set featureAutomaticFittings$ with the featureAutomaticFittings$ from FeatureFlagsApi', () => {
      featureFlagsApi.featureAutomaticFittings$ = of(true);
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      const result = [];
      service.featureAutomaticFittings$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('should set featureAssemblyItemsEnhancements$ with the featureAssemblyItemsEnhancements$ from FeatureFlagsApi', () => {
      featureFlagsApi.featureAssemblyItemsEnhancements$ = of(true);
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      const result = [];
      service.featureAssemblyItemsEnhancements$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('should set isFittingGenerationEnabled$ with the isFittingGenerationEnabled$ from AutomaticFittingsToggleFacade', () => {
      automaticFittingsToggleFacade.isFittingGenerationEnabled$ = of(true);
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      const result = [];
      service.isFittingGenerationEnabled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('should set currentAnnotation$ with the currentAnnotation$ from AnnotationsFacade', () => {
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;
      annotationsFacade.currentAnnotation$ = of(annotation);

      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      const result = [];
      service.currentAnnotation$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(annotation);
    });
  });

  describe('automaticFittings actions', () => {
    it('addConnector should call addConnector from automaticFittingsFacade', () => {
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);
      const connector = { id: 'id', connectionIds: [] } as LengthTakeoffCircleAnnotation;
      const line = { id: '1' } as LengthTakeoffLineAnnotation;
      const currentAnnotationId = 'test-id';
      const currentAnnotationDescription = 'test-description';

      service.addConnector(currentAnnotationId, currentAnnotationDescription, connector, line);

      expect(automaticFittingsFacade.addConnector).toHaveBeenCalledTimes(1);
      expect(automaticFittingsFacade.addConnector).toHaveBeenCalledWith(connector, line, {
        id: currentAnnotationId,
        description: currentAnnotationDescription,
      });
    });

    it('removeLastConnector should call removeLastConnector from automaticFittingsFacade', () => {
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);

      service.removeLastConnector();

      expect(automaticFittingsFacade.removeLastConnector).toHaveBeenCalledTimes(1);
    });

    it('clearSolutionsFromState should call clearSolutionsFromState from automaticFittingsFacade', () => {
      const service: EstimateTakeoffDataAccessStateService = TestBed.inject(EstimateTakeoffDataAccessStateService);

      service.clearSolutionsFromState();

      expect(automaticFittingsFacade.clearSolutionsFromState).toHaveBeenCalledTimes(1);
    });
  });
});
