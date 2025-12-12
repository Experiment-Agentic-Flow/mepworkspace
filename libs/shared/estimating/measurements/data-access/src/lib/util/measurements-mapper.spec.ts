import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AreaTakeoffAnnotation,
  AutoCountTakeoffAnnotation,
  LengthTakeoffAnnotation,
  LineHighlighterAnnotation,
  ManualCountTakeoffAnnotation,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  Quantities,
} from '@hcworkspace/shared/estimating/annotations/util';
import { FabricObject, FabricTakeoffAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { MeasurementsMapper } from './measurements-mapper';

describe('MeasurementsMapper', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let measurementsMapper: MeasurementsMapper;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    jest
      .spyOn(annotationObjectInfo, 'isTakeoffType')
      .mockImplementation(
        (annotation: Annotation | FabricObject): annotation is TakeoffAnnotation | FabricTakeoffAnnotation => {
          if (!(annotation && 'groupType' in annotation)) {
            return false;
          }

          const groupType = annotation.groupType as AnnotationGroupType;

          return [
            AnnotationGroupType.areaTakeoff,
            AnnotationGroupType.lengthTakeoff,
            AnnotationGroupType.manualCountTakeoff,
            AnnotationGroupType.autoCountTakeoff,
          ].includes(groupType);
        }
      );

    spyOnAllFunctions(annotationObjectInfo);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor, {});
    spyOnAllFunctions(annotationQuantityProcessor);

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
      ],
    });

    measurementsMapper = TestBed.inject(MeasurementsMapper);
  });

  describe('fromAnnotationGroups', () => {
    it('happy', () => {
      const manualCountGroup = {
        id: 'gid-manual-count',
        drawingId: 'did2',
        customDescription: 'Custom Manual Count',
        annotations: [
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            layerId: 'lid-manual-count',
            multiDrawingLink: undefined,
          },
        ],
        user: {
          id: 'uid1',
          name: 'Ford Prefect',
        },
      } as AnnotationGroup<ManualCountTakeoffAnnotation>;

      const autoCountGroup = {
        id: 'gid-auto-count',
        drawingId: 'did3',
        customDescription: 'Custom Auto Count',
        annotations: [
          {
            groupType: AnnotationGroupType.autoCountTakeoff,
            layerId: 'lid-auto-count',
          },
        ],
        user: {
          id: 'uid2',
          name: 'Arthur Dent',
        },
      } as AnnotationGroup<AutoCountTakeoffAnnotation>;

      const lengthGroup = {
        id: 'gid-length',
        drawingId: 'did1',
        customDescription: 'Custom Length',
        estimateLineItemId: 'tid1',
        description: 'Length Item Description',
        workspaceId: 'aid-workspace',
        annotations: [
          {
            groupType: AnnotationGroupType.lengthTakeoff,
            layerId: 'lid-length',
            multiDrawingLink: undefined,
          },
        ],
        user: {
          id: 'uid3',
          name: 'Zaphod Beeblebrox',
        },
      } as AnnotationGroup<LengthTakeoffAnnotation>;

      const areaGroup = {
        id: 'gid-area',
        drawingId: 'did4',
        customDescription: 'Custom Area',
        annotations: [
          {
            groupType: AnnotationGroupType.areaTakeoff,
            layerId: 'lid-area',
          },
        ],
      } as AnnotationGroup<AreaTakeoffAnnotation>;

      const nonTakeoffGroup = {
        id: 'gid-non-takeoff',
        drawingId: 'did5',
        customDescription: 'Custom Non-Takeoff',
        annotations: [
          {
            groupType: AnnotationGroupType.lineHighlighter,
            layerId: 'lid-non-takeoff',
          },
        ],
        user: {
          id: 'uid5',
          name: 'Marvin',
        },
      } as AnnotationGroup<LineHighlighterAnnotation>;

      const multiPageCountGroup1 = {
        id: 'gid-multi-page-count-1',
        multiPageId: 'multi-page-id1',
        drawingId: 'did6',
        customDescription: 'Custom Multi-Page Count',
        annotations: [
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            layerId: 'lid-multi-page-count-1',
            multiDrawingLink: {
              allCounts: [{ revisionId: 'did6' }, { revisionId: 'did7' }],
            },
          },
        ],
        user: {
          id: 'uid6',
          name: 'Trillian',
        },
      } as AnnotationGroup<ManualCountTakeoffAnnotation>;

      const multiPageCountGroup2 = {
        id: 'gid-multi-page-count-2',
        multiPageId: 'multi-page-id1',
        drawingId: 'did7',
        customDescription: 'Custom Multi-Page Count',
        annotations: [
          {
            groupType: AnnotationGroupType.manualCountTakeoff,
            layerId: 'lid-multi-page-count-1',
            multiDrawingLink: {
              allCounts: [{ revisionId: 'did6' }, { revisionId: 'did7' }],
            },
          },
        ],
        user: {
          id: 'uid6',
          name: 'Trillian',
        },
      } as AnnotationGroup<ManualCountTakeoffAnnotation>;

      jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockImplementation((group) => {
        switch (group) {
          case manualCountGroup:
            return {
              countedCount: 10,
              totalLength: 0,
              totalArea: 0,
            } as Quantities;
          case autoCountGroup:
            return {
              countedCount: 20,
              totalLength: 0,
              totalArea: 0,
            } as Quantities;
          case lengthGroup:
            return {
              countedCount: 30,
              totalLength: 300,
              totalArea: 0,
            } as Quantities;
          case areaGroup:
            return {
              countedCount: 0,
              totalLength: 400,
              totalArea: 4000,
            } as Quantities;
          case multiPageCountGroup1:
          case multiPageCountGroup2:
            return {
              countedCount: 50,
              totalLength: 0,
              totalArea: 0,
            } as Quantities;
          default:
            return undefined;
        }
      });

      const result = measurementsMapper.fromAnnotationGroups(
        [
          manualCountGroup,
          autoCountGroup,
          lengthGroup,
          nonTakeoffGroup, // expected to be ignored
          areaGroup,
          multiPageCountGroup1, // expected to return a single measurement for both multi-page count groups
          multiPageCountGroup2,
        ],
        { 'aid-workspace': 'The Workspace Name' }
      );

      expect(result).toEqual([
        {
          annotationDescription: 'Custom Manual Count',
          area: 0,
          count: 10,
          drawingIds: ['did2'],
          groupType: AnnotationGroupType.manualCountTakeoff,
          id: 'gid-manual-count',
          isLinked: false,
          itemDescription: undefined,
          layerId: 'lid-manual-count',
          length: 0,
          userName: 'Ford Prefect',
          workspaceNames: [],
        },
        {
          annotationDescription: 'Custom Auto Count',
          area: 0,
          count: 20,
          drawingIds: ['did3'],
          groupType: AnnotationGroupType.autoCountTakeoff,
          id: 'gid-auto-count',
          isLinked: false,
          itemDescription: undefined,
          layerId: 'lid-auto-count',
          length: 0,
          userName: 'Arthur Dent',
          workspaceNames: [],
        },
        {
          annotationDescription: 'Custom Length',
          area: 0,
          count: 30,
          drawingIds: ['did1'],
          groupType: AnnotationGroupType.lengthTakeoff,
          id: 'gid-length',
          isLinked: true,
          itemDescription: 'Length Item Description',
          layerId: 'lid-length',
          length: 300,
          userName: 'Zaphod Beeblebrox',
          workspaceNames: ['The Workspace Name'],
        },
        {
          annotationDescription: 'Custom Area',
          area: 4000,
          count: 0,
          drawingIds: ['did4'],
          groupType: AnnotationGroupType.areaTakeoff,
          id: 'gid-area',
          isLinked: false,
          itemDescription: undefined,
          layerId: 'lid-area',
          length: 400,
          userName: undefined,
          workspaceNames: [],
        },
        {
          annotationDescription: 'Custom Multi-Page Count',
          area: 0,
          count: 50,
          drawingIds: ['did6', 'did7'],
          groupType: AnnotationGroupType.manualCountTakeoff,
          id: 'multi-page-id1',
          isLinked: false,
          itemDescription: undefined,
          layerId: 'lid-multi-page-count-1',
          length: 0,
          userName: 'Trillian',
          workspaceNames: [],
        },
      ]);
    });
  });
});
