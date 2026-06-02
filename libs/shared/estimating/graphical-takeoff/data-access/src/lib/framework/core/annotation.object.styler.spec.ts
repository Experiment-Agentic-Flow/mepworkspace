import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { CanvasSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectStyler } from './annotation.object.styler';

describe('AnnotationObjectStyler', () => {
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationObjectInfo: AnnotationObjectInfo;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  beforeEach(() => {
    jest.resetAllMocks();

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      canvasSettings: signal({
        unlinkedTakeoffOpacity: 20,
      } as CanvasSettings),
    });

    annotationObjectStyler = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
      ],
    }).inject(AnnotationObjectStyler);
  });

  it('should create an instance', () => {
    expect(annotationObjectStyler).toBeTruthy();
  });

  describe('setSpecialStyle', function () {
    [
      { case: 'the object.type = "text"', obj: { type: 'text' } },
      { case: 'the object has not groupType', obj: { groupType: null } },
    ].forEach((testCase: any) => {
      it(`should return if ${testCase.case}`, () => {
        annotationObjectStyler.setSpecialStyle(testCase.obj);

        if (testCase.obj) {
          expect(testCase.obj.stroke).toEqual(undefined);
          expect(testCase.obj.fill).toEqual(undefined);
          expect(testCase.obj.strokeDashArray).toEqual(undefined);
        }
      });
    });

    describe('highlighter and pen', function () {
      [
        {
          groupType: AnnotationGroupType.lineHighlighter,
          type: 'line',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.lineHighlighter,
          type: 'circle',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.freehandHighlighter,
          type: 'path',
          stroke: undefined,
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.lineHighlighter,
          type: 'line',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.lineHighlighter,
          type: 'circle',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.freehandHighlighter,
          type: 'path',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.pen,
          type: 'path',
          stroke: 'other',
          baseStroke: 'baseStroke',
        },
        {
          groupType: AnnotationGroupType.pen,
          type: 'path',
          stroke: 'circle',
          baseStroke: 'baseStroke',
        },
      ].forEach((testCase) =>
        it(`should set stroke as baseStroke if the annotation groupType = '${testCase.groupType}' and type = '${testCase.type}'`, function () {
          const object: any = {
            groupType: testCase.groupType,
            type: testCase.type,
            baseStroke: testCase.baseStroke,
            stroke: testCase.stroke,
            setShadow: () => {},
            set: (obj) => Object.assign(object, obj),
          };

          annotationObjectStyler.setSpecialStyle(object, {});

          expect(object.stroke).toEqual(testCase.baseStroke);
          expect(object.strokeDashArray).toEqual(null);

          if (testCase.type === 'circle') {
            expect(object.fill).toEqual(testCase.baseStroke);
          } else {
            expect(object.fill).toEqual(null);
          }
        })
      );
    });

    it('if rendering shadows, should set unlinked shadow for unlinked takeoff', () => {
      jest.spyOn(annotationObjectStyler, 'createUnlinkedShadow').mockReturnValue('unlinked-shadow' as any);
      (annotationObjectInfo.isTakeoffType as any) = jest.fn().mockReturnValue(true);

      const unlinkedTakeoff = {
        groupType: 'pointGroup',
        counted: true,
        takeoffId: null,
        set: jest.fn().mockName('set'),
      };
      annotationObjectStyler.setSpecialStyle(unlinkedTakeoff, { renderShadows: true });

      expect(unlinkedTakeoff.set).toHaveBeenCalledWith('shadow', 'unlinked-shadow');
    });

    it('if a circle is uncounted, stroke and fill should be almost transparent', () => {
      const obj = {
        counted: false,
        type: 'circle',
        groupType: 'pointGroup',
        stroke: '#A0F1CD',
        fill: '#FFFF33',
        set: jest.fn().mockName('set'),
      };
      (annotationObjectInfo.isTakeoffType as any) = jest.fn().mockReturnValue(true);

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenCalledWith(
        expect.objectContaining({
          stroke: 'rgba(160, 241, 205, 0.01)',
          fill: 'rgba(255, 255, 51, 0.1)',
        })
      );
    });

    it('should retain stroke and fill if takeoff, counted and linked properties are true', () => {
      const obj = {
        stroke: '#A0F1CD',
        fill: '#FFFF33',
        counted: true,
        takeoffId: 'testTakeOffId',
        groupType: 'pointGroup',
        set: jest.fn().mockName('set'),
      };
      (annotationObjectInfo.isTakeoffType as any) = jest.fn().mockReturnValue(true);

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenCalledWith(
        expect.objectContaining({
          stroke: '#A0F1CD',
          fill: '#FFFF33',
        })
      );
    });

    it('should apply unlinked takeoff opacity when takeoff is counted and not linked', () => {
      const obj = {
        stroke: '#A0F1CD',
        fill: '#FFFF33',
        counted: true,
        takeoffId: null,
        groupType: 'pointGroup',
        set: jest.fn().mockName('set'),
      };
      (annotationObjectInfo.isTakeoffType as any) = jest.fn().mockReturnValue(true);

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenNthCalledWith(1, 'shadow', null);
      expect(obj.set).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          stroke: 'rgba(160, 241, 205, 0.2)',
          fill: 'rgba(255, 255, 51, 0.2)',
        })
      );
    });

    [
      { groupType: AnnotationGroupType.polygonWorkspace, type: 'type', expected: true },
      { groupType: AnnotationGroupType.polygon, type: 'type', expected: true },
      { groupType: AnnotationGroupType.avoidanceArea, type: 'type', expected: true },
      { groupType: AnnotationGroupType.rectangle, type: 'type', expected: true },
      { groupType: AnnotationGroupType.rectangularWorkspace, type: 'type', expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, type: 'type', expected: true },
      { groupType: AnnotationGroupType.arrow, type: 'triangle', expected: true },
      { groupType: 'other', expected: false },
    ].forEach((testCase) => {
      it(`should set stroke as vertexStroke when groupType = ${testCase.groupType}`, () => {
        const obj = {
          baseVertexStroke: 'baseVertexStroke',
          groupType: testCase.groupType,
          set: jest.fn().mockName('set'),
          stroke: 'stroke',
          type: testCase.type,
        };

        annotationObjectStyler.setSpecialStyle(obj);

        expect(obj.set).toHaveBeenCalledWith(
          expect.objectContaining({
            stroke: testCase.expected ? obj.baseVertexStroke : obj.stroke,
          })
        );
      });
    });

    it(`should set stroke to vertexStroke value when type = '${AnnotationType.amorphousVertex}' or '${AnnotationType.circle}'`, () => {
      let obj = {
        type: AnnotationType.amorphousVertex,
        groupType: 'group-Type',
        stroke: '#FF5733',
        baseVertexStroke: '#CEFF33',
        set: jest.fn().mockName('set'),
      };

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenCalledWith(
        expect.objectContaining({
          stroke: '#CEFF33',
        })
      );

      obj = {
        type: AnnotationType.circle,
        stroke: '#FF5733',
        groupType: 'group-Type',
        baseVertexStroke: '#CEFF33',
        set: jest.fn().mockName('set'),
      };

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenCalledWith(
        expect.objectContaining({
          stroke: '#CEFF33',
        })
      );
    });

    it(`set backgroundColor as baseFill for groupType = '${AnnotationGroupType.note}'`, () => {
      const obj = {
        baseFill: 'baseFill',
        groupType: AnnotationGroupType.note,
        backgroundColor: undefined,
        set: jest.fn().mockName('set'),
      };

      annotationObjectStyler.setSpecialStyle(obj);

      expect(obj.set).toHaveBeenCalledWith(
        expect.objectContaining({
          backgroundColor: obj.baseFill,
        })
      );
    });

    describe('set fill depending on type and groupType', () => {
      [
        {
          type: AnnotationType.circle,
          groupType: 'circle',
        },
        {
          type: AnnotationType.rectangularWorkspace,
          groupType: AnnotationGroupType.rectangularWorkspace,
        },
        {
          type: AnnotationType.polygonWorkspace,
          groupType: AnnotationGroupType.polygonWorkspace,
        },
        {
          type: AnnotationType.rectangle,
          groupType: AnnotationGroupType.rectangle,
        },
        {
          type: AnnotationType.polygon,
          groupType: AnnotationGroupType.polygon,
        },
        {
          type: AnnotationType.avoidanceArea,
          groupType: AnnotationGroupType.avoidanceArea,
        },
        {
          type: AnnotationType.rectangle,
          groupType: MiscFabricGroupType.patternSearchBox,
        },
      ].forEach((testCase) =>
        it(`should set fill when type = '${testCase.type}' and groupType='${testCase.groupType}'`, () => {
          const obj = {
            type: testCase.type,
            groupType: testCase.groupType,
            fill: '#FFFF33',
            set: jest.fn().mockName('set'),
          };

          annotationObjectStyler.setSpecialStyle(obj);

          expect(obj.set).toHaveBeenCalledWith(
            expect.objectContaining({
              fill: 'rgba(255, 255, 51, 0.1)',
            })
          );
        })
      );

      it(`should convert fill from hex to rgba when groupType = ${MiscFabricGroupType.patternSearchBox}`, () => {
        const obj = {
          groupType: MiscFabricGroupType.patternSearchBox,
          fill: '#CEFF33',
          set: jest.fn().mockName('set'),
        };

        annotationObjectStyler.setSpecialStyle(obj);

        expect(obj.set).toHaveBeenCalledWith(
          expect.objectContaining({
            fill: 'rgba(206, 255, 51, 0.1)',
          })
        );
      });

      it(`should apply selection rectangle styling when groupType = ${MiscFabricGroupType.selectionRectangle}`, () => {
        const obj = {
          groupType: MiscFabricGroupType.selectionRectangle,
          set: jest.fn().mockName('set'),
        };

        annotationObjectStyler.setSpecialStyle(obj);

        // First call is for 'shadow', null
        expect(obj.set).toHaveBeenNthCalledWith(1, 'shadow', null);

        // Second call should set stroke, fill, and strokeDashArray
        expect(obj.set).toHaveBeenNthCalledWith(2, {
          stroke: StyleConstants.SELECTION_RECTANGLE_STYLE.stroke,
          fill: StyleConstants.SELECTION_RECTANGLE_STYLE.fill,
          strokeDashArray: StyleConstants.SELECTION_RECTANGLE_STYLE.strokeDashArray,
        });
      });
    });

    describe('readObjectStyles', () => {
      it('circle strokeDashArray should be null when groupType = connectedLine', () => {
        const obj = {
          type: 'circle',
          groupType: AnnotationGroupType.lengthTakeoff,
          strokeDashArray: 'anything',
          set: jest.fn().mockName('set'),
        };

        annotationObjectStyler.setSpecialStyle(obj);

        expect(obj.set).toHaveBeenCalledWith(
          expect.objectContaining({
            strokeDashArray: null,
          })
        );
      });
    });
  });

  describe('createSelectShadow()', () => {
    it('should return a fabric shadow using select options', () => {
      jest.spyOn(fabric, 'Shadow').mockImplementation(function (options) {
        this.options = options;
        return this;
      });

      const result = annotationObjectStyler.createSelectShadow() as any;

      expect(result.options).toEqual(StyleConstants.SELECT_SHADOW);
    });
  });

  describe('createUnlinkedShadow()', () => {
    it('should return a fabric shadow using unlinked options', () => {
      jest.spyOn(fabric, 'Shadow').mockImplementation(function (options) {
        this.options = options;
        return this;
      });

      const result = annotationObjectStyler.createUnlinkedShadow() as any;

      expect(result.options).toEqual(StyleConstants.UNLINKED_SHADOW);
    });
  });
});
