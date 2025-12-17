import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  Point,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { LengthTakeoffProcessor } from './length-takeoff.processor';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('LengthTakeoffProcessor', () => {
  let processor: LengthTakeoffProcessor;
  let annotationsApi: AnnotationsApi;
  let calculate: Calculate;
  let connection: Connection;
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let objectFactory: ObjectFactory;
  let utilities: Utilities;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      setPendingAnnotationGroups: jest.fn(),
      commitPendingAnnotationGroupById: jest.fn(),
      discardPendingAnnotationGroups: jest.fn(),
    });

    calculate = MockService(Calculate, {
      getScaledLineLengths: jest.fn().mockReturnValue({ length: 100, rawLength: 100 }),
    });

    connection = MockService(Connection, {
      connect: jest.fn(),
    });

    fabricAnnotationConverter = MockService(FabricAnnotationConverter, {
      toAnnotationGroups: jest.fn().mockReturnValue([{ id: 'test-group-id' }]),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    utilities = MockService(Utilities, {
      setObjectSpecialStyle: jest.fn(),
      setObjectSelectionBehavior: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        LengthTakeoffProcessor,
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: Calculate, useValue: calculate },
        { provide: Connection, useValue: connection },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: Utilities, useValue: utilities },
      ],
    });

    processor = TestBed.inject(LengthTakeoffProcessor);
  });

  describe('createGroup', () => {
    let points: Point[];
    let mockCircle: FabricLengthTakeoffCircleAnnotation;
    let mockLine: FabricLengthTakeoffLineAnnotation;

    beforeEach(() => {
      points = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
      ];

      mockCircle = {
        groupId: '',
        groupType: undefined,
        ordinal: 0,
        counted: false,
      } as FabricLengthTakeoffCircleAnnotation;

      mockLine = {
        groupId: '',
        groupType: undefined,
        ordinal: 0,
        length: 0,
        rawLength: 0,
      } as FabricLengthTakeoffLineAnnotation;

      jest.spyOn(objectFactory, 'buildCircle').mockReturnValue(mockCircle);
      jest.spyOn(objectFactory, 'buildLine').mockReturnValue(mockLine);

      jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('test-guid-123');
    });

    it('should create circles and lines from points', () => {
      processor.createGroup(points, 'commit');

      expect(objectFactory.buildCircle).toHaveBeenCalledTimes(3);
      expect(objectFactory.buildLine).toHaveBeenCalledTimes(2);
    });

    it('should build circles at correct coordinates', () => {
      processor.createGroup(points, 'commit');

      expect(objectFactory.buildCircle).toHaveBeenCalledWith({}, 0, 0);
      expect(objectFactory.buildCircle).toHaveBeenCalledWith({}, 100, 0);
      expect(objectFactory.buildCircle).toHaveBeenCalledWith({}, 100, 100);
    });

    it('should build lines with correct point coordinates', () => {
      processor.createGroup(points, 'commit');

      expect(objectFactory.buildLine).toHaveBeenCalledWith({}, [0, 0, 100, 0]);
      expect(objectFactory.buildLine).toHaveBeenCalledWith({}, [100, 0, 100, 100]);
    });

    it('should assign group properties to circles', () => {
      processor.createGroup(points, 'commit');

      expect(mockCircle.groupId).toBe('test-guid-123');
      expect(mockCircle.groupType).toBe(AnnotationGroupType.lengthTakeoff);
      expect(mockCircle.counted).toBe(false);
    });

    it('should assign correct ordinals to circles', () => {
      const circles: FabricLengthTakeoffCircleAnnotation[] = [];

      (objectFactory.buildCircle as jest.Mock).mockImplementation(() => {
        const circle = { ...mockCircle };
        circles.push(circle as FabricLengthTakeoffCircleAnnotation);
        return circle;
      });

      processor.createGroup(points, 'commit');

      expect(circles[0].ordinal).toBe(0);
      expect(circles[1].ordinal).toBe(2);
      expect(circles[2].ordinal).toBe(4);
    });

    it('should assign group properties to lines', () => {
      processor.createGroup(points, 'commit');

      expect(mockLine.groupId).toBe('test-guid-123');
      expect(mockLine.groupType).toBe(AnnotationGroupType.lengthTakeoff);
    });

    it('should assign correct ordinals to lines', () => {
      const lines: FabricLengthTakeoffLineAnnotation[] = [];
      (objectFactory.buildLine as jest.Mock).mockImplementation(() => {
        const line = { ...mockLine };
        lines.push(line as FabricLengthTakeoffLineAnnotation);
        return line;
      });

      processor.createGroup(points, 'commit');

      expect(lines[0].ordinal).toBe(1);
      expect(lines[1].ordinal).toBe(3);
    });

    it('should calculate scaled line lengths', () => {
      processor.createGroup(points, 'commit');

      expect(calculate.getScaledLineLengths).toHaveBeenCalledTimes(2);
      expect(mockLine.length).toBe(100);
      expect(mockLine.rawLength).toBe(100);
    });

    it('should set special style for all objects', () => {
      processor.createGroup(points, 'commit');

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledTimes(5); // 3 circles + 2 lines
    });

    it('should set selection behavior for all objects', () => {
      processor.createGroup(points, 'commit');

      expect(utilities.setObjectSelectionBehavior).toHaveBeenCalledTimes(5); // 3 circles + 2 lines
    });

    it('should connect circles to lines with correct attachment points', () => {
      processor.createGroup(points, 'commit');

      expect(connection.connect).toHaveBeenCalledTimes(4);
    });

    it('should convert fabric annotations to annotation groups', () => {
      processor.createGroup(points, 'commit');

      expect(fabricAnnotationConverter.toAnnotationGroups).toHaveBeenCalledTimes(1);
      const callArg = (fabricAnnotationConverter.toAnnotationGroups as jest.Mock).mock.calls[0][0];
      expect(callArg).toHaveLength(5); // 3 circles + 2 lines
    });

    it('should set pending annotation groups', () => {
      processor.createGroup(points, 'pending');

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith([{ id: 'test-group-id' }]);
    });

    it('should commit pending annotation group', () => {
      processor.createGroup(points, 'commit');

      expect(annotationsApi.commitPendingAnnotationGroupById).toHaveBeenCalledWith('test-group-id');
    });

    it('should handle single point', () => {
      const singlePoint = [{ x: 50, y: 50 }];

      processor.createGroup(singlePoint, 'commit');

      expect(objectFactory.buildCircle).toHaveBeenCalledTimes(1);
      expect(objectFactory.buildLine).not.toHaveBeenCalled();
      expect(connection.connect).not.toHaveBeenCalled();
    });

    it('should handle two points', () => {
      const twoPoints = [
        { x: 0, y: 0 },
        { x: 100, y: 100 },
      ];

      processor.createGroup(twoPoints, 'commit');

      expect(objectFactory.buildCircle).toHaveBeenCalledTimes(2);
      expect(objectFactory.buildLine).toHaveBeenCalledTimes(1);
      expect(connection.connect).toHaveBeenCalledTimes(2);
    });

    it('should generate unique group ID for each invocation', () => {
      jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValueOnce('guid-1').mockReturnValueOnce('guid-2');

      const circles1: FabricLengthTakeoffCircleAnnotation[] = [];
      const circles2: FabricLengthTakeoffCircleAnnotation[] = [];

      (objectFactory.buildCircle as jest.Mock)
        .mockImplementationOnce(() => {
          const circle = { ...mockCircle };
          circles1.push(circle as FabricLengthTakeoffCircleAnnotation);
          return circle;
        })
        .mockImplementationOnce(() => {
          const circle = { ...mockCircle };
          circles2.push(circle as FabricLengthTakeoffCircleAnnotation);
          return circle;
        });

      processor.createGroup([{ x: 0, y: 0 }], 'commit');
      processor.createGroup([{ x: 10, y: 10 }], 'commit');

      expect(circles1[0].groupId).toBe('guid-1');
      expect(circles2[0].groupId).toBe('guid-2');
    });
  });

  describe('saveAnyPendingGroups', () => {
    let mockCircle: FabricLengthTakeoffCircleAnnotation;

    beforeEach(() => {
      mockCircle = {
        groupId: '',
        groupType: undefined,
        ordinal: 0,
        counted: false,
      } as FabricLengthTakeoffCircleAnnotation;

      jest.spyOn(objectFactory, 'buildCircle').mockReturnValue(mockCircle);

      jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValueOnce('group-1').mockReturnValueOnce('group-2');
      jest
        .spyOn(fabricAnnotationConverter, 'toAnnotationGroups')
        .mockReturnValueOnce([{ id: 'group-1' }] as AnnotationGroup[])
        .mockReturnValueOnce([{ id: 'group-2' }] as AnnotationGroup[]);
    });

    it('should commit all pending annotation groups', () => {
      // Create two pending groups
      processor.createGroup([{ x: 0, y: 0 }], 'pending');
      processor.createGroup([{ x: 10, y: 10 }], 'pending');

      processor.saveAnyPendingGroups();

      expect(annotationsApi.commitPendingAnnotationGroupById).toHaveBeenCalledTimes(2);
      expect(annotationsApi.commitPendingAnnotationGroupById).toHaveBeenCalledWith('group-1');
      expect(annotationsApi.commitPendingAnnotationGroupById).toHaveBeenCalledWith('group-2');
    });
  });
});
