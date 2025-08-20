import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  ArrowAnnotation,
  LengthTakeoffAnnotation,
  PolygonWorkspaceAnnotation,
  RectangularWorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementsEvents } from '@hcworkspace/shared/estimating/measurements/api';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of, Subject, throwError } from 'rxjs';
import { MeasurementService } from '../services/measurement.service';
import { MeasurementsMapper } from '../util/measurements-mapper';
import { MeasurementsActions } from './measurements.actions';
import { MeasurementsFacade } from './measurements.facade';
import { MEASUREMENTS_FEATURE_KEY, MeasurementsState } from './measurements.reducer';

describe('MeasurementsFacade', () => {
  let annotationsApi: AnnotationsApi;
  let estimatesApi: EstimatesApi;
  let measurementService: MeasurementService;
  let measurementsMapper: MeasurementsMapper;
  let mepToastService: MepToastService;

  let initialState: MeasurementsState;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      annotationLoadData: signal({ drawingId: 'test-drawing-id', loaded: false as const }),
    });
    spyOnAllFunctions(annotationsApi);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal(undefined),
    });
    spyOnAllFunctions(estimatesApi);

    measurementService = MockService(MeasurementService, {});
    spyOnAllFunctions(measurementService);

    measurementsMapper = MockService(MeasurementsMapper, {
      fromAnnotationGroups: () => [],
    });
    spyOnAllFunctions(measurementsMapper);

    mepToastService = MockService(MepToastService, {});
    spyOnAllFunctions(mepToastService);

    initialState = { isSummaryOpen: false, trackingMeasurements: false, isSummaryDownloadInProgress: false };

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: MeasurementService, useValue: measurementService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MeasurementsMapper, useValue: measurementsMapper },
        { provide: MepToastService, useValue: mepToastService },
        provideMockStore({
          initialState: { [MEASUREMENTS_FEATURE_KEY]: initialState },
        }),
      ],
    });
  });

  describe('isSummaryOpen', () => {
    it('should dispatch setIsSummaryOpen', () => {
      const storeStub = TestBed.inject(Store);
      const dispatch = jest.spyOn(storeStub, 'dispatch');

      const measurementsFacade = TestBed.inject(MeasurementsFacade);
      measurementsFacade.setIsSummaryOpen(true);

      expect(dispatch).toHaveBeenCalledWith(MeasurementsActions.setIsSummaryOpen({ isOpen: true }));
    });
  });

  describe('downloadSummary', () => {
    it('should dispatch downloadSummary', () => {
      const storeStub = TestBed.inject(Store);
      const dispatch = jest.spyOn(storeStub, 'dispatch');

      const measurementsFacade = TestBed.inject(MeasurementsFacade);
      measurementsFacade.downloadSummary();

      expect(dispatch).toHaveBeenCalledWith(MeasurementsActions.downloadSummary());
    });
  });

  describe('selectedEstimateMeasurements', () => {
    it('should be empty array by default', () => {
      const measurementsFacade = TestBed.inject(MeasurementsFacade);
      expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([]);
    });

    describe('when NOT tracking measurements', () => {
      beforeEach(() => {
        initialState.trackingMeasurements = false;
      });

      it('should not fetch measurements on estimate change', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [{ id: 'test-mmt-id' }] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable();
        expect(measurementService.getMeasurementsByEstimateId).not.toHaveBeenCalled();

        await TestBed.inject(ApplicationRef).whenStable();
        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([]);
      });
    });

    describe('when tracking measurements', () => {
      beforeEach(() => {
        initialState.trackingMeasurements = true;
      });

      it('should fetch measurements on estimate change', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [{ id: 'test-mmt-id' }] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable();
        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id');

        await TestBed.inject(ApplicationRef).whenStable();
        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual(fetchedMeasurements);
      });

      it('should not fetch measurements if no estimate is selected', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal(undefined));

        const fetchedMeasurements = [{ id: 'test-mmt-id' }] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).not.toHaveBeenCalled();
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([]);
      });

      it('should cancel an ongoing request if a different estimate is selected', async () => {
        const selectedEstimateId = signal('test-estimate-id1');
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(selectedEstimateId);

        const fetchedMeasurements1$ = new Subject<Measurement[]>();
        const fetchedMeasurements2$ = new Subject<Measurement[]>();
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockImplementation((estimateId) => {
          if (estimateId === 'test-estimate-id1') {
            return fetchedMeasurements1$;
          } else if (estimateId === 'test-estimate-id2') {
            return fetchedMeasurements2$;
          }
        });

        jest.spyOn(console, 'debug').mockImplementation();

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id1');

        selectedEstimateId.set('test-estimate-id2');
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id2');

        fetchedMeasurements2$.next([{ id: 'test-mmt-id2' } as Measurement]);
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(console.debug).toHaveBeenCalledWith(
          expect.stringContaining('Failed to get measurements'),
          expect.anything()
        ); // because we unsubscribed from #1

        fetchedMeasurements1$.next([{ id: 'test-mmt-id1' } as Measurement]);
        await TestBed.inject(ApplicationRef).whenStable(); // nothing should really happen here if we unsubscribed correctly from #1

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([{ id: 'test-mmt-id2' } as Measurement]);
      });

      it('should update measurements on annotation changes', async () => {
        // This test sets up a scenario where the server returns measurements for 3 different drawings (did1, did2,
        // did3). Then we simulate that the annotations are loaded for drawing 1 (did1) and the measurements list is
        // updated correctly:
        // - new measurements are added to the list,
        // - updated measurements are replaced in the list,
        // - deleted measurements are removed,
        // - measurements from other drawings are left untouched (unless they are multi-page measurements that include
        //   the current drawing, did1)

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [
          { id: 'mid11', drawingIds: ['did1'], count: 11 },
          { id: 'mid12', drawingIds: ['did1'], count: 12 },

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          { id: 'mid120', drawingIds: ['did1', 'did2'], count: 120 },
          { id: 'mid210', drawingIds: ['did2', 'did1'], count: 210 },

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },
        ] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const annotationLoadData = signal<ReturnType<AnnotationsApi['annotationLoadData']>>({
          drawingId: 'did1',
          loaded: false,
        });
        jest.spyOn(annotationsApi, 'annotationLoadData').mockImplementation(annotationLoadData);

        jest.spyOn(measurementsMapper, 'fromAnnotationGroups').mockImplementation((groups) => {
          if (!groups.length) {
            return [];
          }

          // when annotationGroups is set to [{}] we'll pretend to return measurements for drawing 1 (did1)
          return [
            { id: 'mid11', drawingIds: ['did1'], count: 110 }, // updated count
            // mid12 is deleted
            { id: 'mid13', drawingIds: ['did1'], count: 130 }, // added

            { id: 'mid120', drawingIds: ['did1', 'did2'], count: 1200 }, // updated count
            // mid210 is deleted
          ] as Measurement[];
        });

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id');
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual(fetchedMeasurements);

        annotationLoadData.set({
          drawingId: 'did1',
          loaded: true,
          annotationGroups: [{ annotations: [{ visible: true }] }] as AnnotationGroup[],
        });
        await TestBed.inject(ApplicationRef).whenStable(); // run effect updateMeasurementsOnAnnotationChanges

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
          // mid11 is updated (found below)
          // mid12 is deleted

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          // mid120 is updated (found below)
          // mid210 is deleted

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },

          // replaced measurements will end up last in the array (not a requirement, we don't care about the order):

          { id: 'mid11', drawingIds: ['did1'], count: 110 }, // updated count
          { id: 'mid13', drawingIds: ['did1'], count: 130 }, // added
          { id: 'mid120', drawingIds: ['did1', 'did2'], count: 1200 }, // updated count
        ] as Measurement[]);
      });

      it('should update a multi-page measurement when it is updated to include the current drawing', async () => {
        // This verifies where in the implementation we replace by measurement id (on top of the drawing id):
        //
        // We need to treat this scenario separately because as soon as the first group of the measurement is drawn on
        // drawing 1, the group is saved and appears in the summary. Only when we draw it on drawing 2 it will obtain
        // the new drawing id.

        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [{ id: 'mid12', drawingIds: ['did1'], count: 120 }] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const annotationLoadData = signal<ReturnType<AnnotationsApi['annotationLoadData']>>({
          drawingId: 'did2',
          loaded: false,
        });
        jest.spyOn(annotationsApi, 'annotationLoadData').mockImplementation(annotationLoadData);

        jest.spyOn(measurementsMapper, 'fromAnnotationGroups').mockImplementation((groups) => {
          if (!groups.length) {
            return [];
          }

          // when annotationGroups is set to [{}] we'll pretend to return measurements for drawing 2 (did2)
          return [
            { id: 'mid12', drawingIds: ['did1', 'did2'], count: 1200 }, // updated count and added drawing did2
          ] as Measurement[];
        });

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id');
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual(fetchedMeasurements);

        annotationLoadData.set({
          drawingId: 'did2',
          loaded: true,
          annotationGroups: [{ annotations: [{ visible: true }] }] as AnnotationGroup[],
        });
        await TestBed.inject(ApplicationRef).whenStable(); // run effect updateMeasurementsOnAnnotationChanges

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
          { id: 'mid12', drawingIds: ['did1', 'did2'], count: 1200 }, // updated count and added drawing did2
        ] as Measurement[]);
      });

      it('should include workspace names', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const annotationLoadData = signal<ReturnType<AnnotationsApi['annotationLoadData']>>({
          drawingId: 'did2',
          loaded: true,
          annotationGroups: [
            {
              workspaceId: 'rectWorkspaceId',
              annotations: [{ visible: true, groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup<LengthTakeoffAnnotation>,
            {
              annotations: [
                {
                  id: 'rectWorkspaceId',
                  visible: true,
                  groupType: AnnotationGroupType.rectangularWorkspace,
                  label: 'Rect Workspace',
                },
              ],
            } as AnnotationGroup<RectangularWorkspaceAnnotation>,
            {
              annotations: [{ visible: true, groupType: AnnotationGroupType.arrow }],
            } as AnnotationGroup<ArrowAnnotation>,
            {
              annotations: [
                {
                  id: 'polygonWorkspaceId',
                  visible: true,
                  groupType: AnnotationGroupType.polygonWorkspace,
                  label: 'Polygon Workspace',
                },
              ],
            } as AnnotationGroup<PolygonWorkspaceAnnotation>,
          ],
        });
        jest.spyOn(annotationsApi, 'annotationLoadData').mockImplementation(annotationLoadData);

        TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable();

        expect(measurementsMapper.fromAnnotationGroups).toHaveBeenCalledWith(expect.anything(), {
          rectWorkspaceId: 'Rect Workspace',
          polygonWorkspaceId: 'Polygon Workspace',
        });
      });

      it('should update when loaded annotation groups are empty (last measurement on drawing is deleted)', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [
          { id: 'mid11', drawingIds: ['did1'], count: 11 },
          { id: 'mid12', drawingIds: ['did1'], count: 12 },

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          { id: 'mid120', drawingIds: ['did1', 'did2'], count: 120 },
          { id: 'mid210', drawingIds: ['did2', 'did1'], count: 210 },

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },
        ] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const annotationLoadData = signal<ReturnType<AnnotationsApi['annotationLoadData']>>({
          drawingId: 'did1',
          loaded: false,
        });
        jest.spyOn(annotationsApi, 'annotationLoadData').mockImplementation(annotationLoadData);

        jest.spyOn(measurementsMapper, 'fromAnnotationGroups').mockImplementation((groups) => {
          if (!groups.length) {
            return [];
          }

          // when annotationGroups is set to [{}] we'll pretend to return measurements for drawing 1 (did1)
          return [
            // all measurements are deleted
          ] as Measurement[];
        });

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id');
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual(fetchedMeasurements);

        annotationLoadData.set({
          drawingId: 'did1',
          loaded: true,
          annotationGroups: [{ annotations: [{ visible: true }] }] as AnnotationGroup[],
        });
        await TestBed.inject(ApplicationRef).whenStable(); // run effect updateMeasurementsOnAnnotationChanges

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
          // mid11 is deleted
          // mid12 is deleted

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          // mid120 is deleted,
          // mid210 is deleted,

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },
        ] as Measurement[]);
      });

      it('should update when loaded annotation groups not visible (last measurement on drawing is soft-deleted)', async () => {
        jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));

        const fetchedMeasurements = [
          { id: 'mid11', drawingIds: ['did1'], count: 11 },
          { id: 'mid12', drawingIds: ['did1'], count: 12 },

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          { id: 'mid120', drawingIds: ['did1', 'did2'], count: 120 },
          { id: 'mid210', drawingIds: ['did2', 'did1'], count: 210 },

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },
        ] as Measurement[];
        jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(fetchedMeasurements));

        const annotationLoadData = signal<ReturnType<AnnotationsApi['annotationLoadData']>>({
          drawingId: 'did1',
          loaded: false,
        });
        jest.spyOn(annotationsApi, 'annotationLoadData').mockImplementation(annotationLoadData);

        jest.spyOn(measurementsMapper, 'fromAnnotationGroups').mockImplementation((groups) => {
          if (!groups.length) {
            return [];
          }

          // when annotationGroups is set to [{}] we'll pretend to return measurements for drawing 1 (did1)
          return [
            // all measurements are deleted
          ] as Measurement[];
        });

        const measurementsFacade = TestBed.inject(MeasurementsFacade);
        await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange

        expect(measurementService.getMeasurementsByEstimateId).toHaveBeenCalledWith('test-estimate-id');
        await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual(fetchedMeasurements);

        annotationLoadData.set({
          drawingId: 'did1',
          loaded: true,
          annotationGroups: [{ annotations: [{ visible: false }] }] as AnnotationGroup[],
        });
        await TestBed.inject(ApplicationRef).whenStable(); // run effect updateMeasurementsOnAnnotationChanges

        expect(measurementsMapper.fromAnnotationGroups).toHaveBeenCalledWith([], {});
        expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
          // mid11 is deleted
          // mid12 is deleted

          { id: 'mid21', drawingIds: ['did2'], count: 21 },
          { id: 'mid22', drawingIds: ['did2'], count: 22 },
          { id: 'mid23', drawingIds: ['did2'], count: 23 },

          { id: 'mid31', drawingIds: ['did3'], count: 31 },

          // mid120 is deleted,
          // mid210 is deleted,

          { id: 'mid230', drawingIds: ['did2', 'did3'], count: 230 },
          { id: 'mid320', drawingIds: ['did3', 'did2'], count: 320 },
        ] as Measurement[]);
      });
    });
  });

  describe('findInSummary', () => {
    it('should dispatch measurementIdToSelect', (done) => {
      const storeStub = TestBed.inject(Store);
      const dispatch = jest.spyOn(storeStub, 'dispatch');

      const measurementsFacade = TestBed.inject(MeasurementsFacade);

      measurementsFacade.measurementIdToSelect$.subscribe((id) => {
        expect(id).toEqual('test-id');
        done();
      });
      measurementsFacade.findInSummary('test-id');

      expect(dispatch).not.toHaveBeenCalled();
    });
  });

  describe('patchMeasurementById', () => {
    it('happy', async () => {
      const dispatch = jest.spyOn(TestBed.inject(Store), 'dispatch');

      const measurementsFacade = await setupInitialMeasurements([
        { id: 'mid0', layerId: 'lid0', annotationDescription: 'ad0' },
        { id: 'mid1', layerId: 'lid1', annotationDescription: 'ad1' },
        { id: 'mid2', layerId: 'lid2', annotationDescription: 'ad2' },
      ] as Measurement[]);

      jest.spyOn(measurementService, 'patchMeasurementById').mockImplementation((id, patch) => {
        if (id === 'mid1' && patch.layerId === 'new-lid') {
          return of({ id: 'mid1', layerId: 'new-lid', annotationDescription: 'ad1' } as Measurement);
        } else {
          return throwError(() => '😢');
        }
      });

      await measurementsFacade.patchMeasurementById('mid1', { layerId: 'new-lid' });

      expect(mepToastService.error).not.toHaveBeenCalled();
      expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
        { id: 'mid0', layerId: 'lid0', annotationDescription: 'ad0' },
        { id: 'mid1', layerId: 'new-lid', annotationDescription: 'ad1' },
        { id: 'mid2', layerId: 'lid2', annotationDescription: 'ad2' },
      ] as Measurement[]);
      expect(dispatch).toHaveBeenCalledWith(
        MeasurementsEvents.measurementPatched({
          measurementId: 'mid1',
          patch: { layerId: 'new-lid' },
        })
      );
    });

    it('should show error toast on failure', async () => {
      const dispatch = jest.spyOn(TestBed.inject(Store), 'dispatch');

      const measurementsFacade = await setupInitialMeasurements([
        { id: 'mid0', layerId: 'lid0', annotationDescription: 'ad0' },
        { id: 'mid1', layerId: 'lid1', annotationDescription: 'ad1' },
        { id: 'mid2', layerId: 'lid2', annotationDescription: 'ad2' },
      ] as Measurement[]);

      jest.spyOn(measurementService, 'patchMeasurementById').mockImplementation(() => throwError(() => '😢'));

      await measurementsFacade.patchMeasurementById('mid1', { layerId: 'new-lid' });

      expect(mepToastService.error).toHaveBeenCalled();
      expect(measurementsFacade.selectedEstimateMeasurements()).toEqual([
        { id: 'mid0', layerId: 'lid0', annotationDescription: 'ad0' },
        { id: 'mid1', layerId: 'lid1', annotationDescription: 'ad1' },
        { id: 'mid2', layerId: 'lid2', annotationDescription: 'ad2' },
      ] as Measurement[]);
      expect(dispatch).not.toHaveBeenCalled();
    });
  });

  async function setupInitialMeasurements(measurements: Measurement[]) {
    initialState.trackingMeasurements = true;

    jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('test-estimate-id'));
    jest.spyOn(measurementService, 'getMeasurementsByEstimateId').mockReturnValue(of(measurements));

    const measurementsFacade = TestBed.inject(MeasurementsFacade);

    await TestBed.inject(ApplicationRef).whenStable(); // run effect fetchMeasurementsOnEstimateChange
    await TestBed.inject(ApplicationRef).whenStable(); // resolve promise getMeasurementsByEstimateId

    return measurementsFacade;
  }
});
