import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Decorated,
  DecorationSpecialTypes,
  FabricDecoration,
  FabricDimensionLineAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricLineHighlighterLineAnnotation,
  FabricObjectWith,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import Calculate from './calculate';
import Decoration from './decoration';
import { LocalizationUtilities } from './localization-utilities';
import { ObjectUtils } from './utilities.object';
import {
  CanvasSettings,
  PointTexts,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { signal } from '@angular/core';

describe('Decoration', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let decoration: Decoration;
  let localizationUtilities: LocalizationUtilities;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    annotationObjectInfo.getAbsoluteCoordsOffset = jest.fn().mockReturnValue({
      left: 0,
      top: 0,
    });

    jest.spyOn(Calculate, 'getCircleOffsetPoint').mockImplementation((x, y) => ({ x, y }));

    jest.spyOn(ObjectUtils, 'remove');

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      canvasSettings: jest.fn().mockReturnValue({} as CanvasSettings),
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isPointTextHidden: signal(false),
    });

    decoration = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
        {
          provide: LocalizationUtilities,
          useValue: localizationUtilities,
        },
        {
          provide: SharedUserCompanySettingsApi,
          useValue: sharedUserCompanySettingsApi,
        },
        {
          provide: SharedGraphicalTakeoffFacade,
          useValue: sharedGraphicalTakeoffFacade,
        },
      ],
    }).inject(Decoration);
  });

  describe('attach()', () => {
    let decorations;
    let objWithDecorations;
    beforeEach(function () {
      decorations = [
        {
          id: 'decoration-0-id',
          sendToBack: jest.fn().mockName('decoration 0 sendToBack'),
          set: () => {},
        },
        {
          id: 'decoration-1-id',
          sendToBack: jest.fn().mockName('decoration 1 sendToBack'),
          set: () => {},
        },
      ];

      objWithDecorations = {
        canvas: { add: jest.fn().mockName('obj canvas add') },
      };
      decoration.attach(objWithDecorations, decorations[0]);
      decoration.attach(objWithDecorations, decorations[1]);
    });

    it('should pass uoM to updateDecorationText when updateDecorations is called', () => {
      const obj = {
        length: 10,
      } as FabricObjectWith<'decorations'>;
      const uom = 'm';

      jest.spyOn(decoration, 'updateDecorationText').mockReturnValue('10m');

      decoration.attach(obj, decorations[0], false, uom);
      obj.updateDecorations(true);

      expect(decoration.updateDecorationText).toHaveBeenCalledWith(expect.anything(), decorations[0], uom);
    });

    it('should not pass uoM when not provided in attach', () => {
      const obj = {
        length: 10,
      } as FabricObjectWith<'decorations'>;

      jest.spyOn(decoration, 'updateDecorationText').mockReturnValue('10ft');

      decoration.attach(obj, decorations[0], false);
      obj.updateDecorations(true);

      expect(decoration.updateDecorationText).toHaveBeenCalledWith(expect.anything(), decorations[0], undefined);
    });

    describe('showDecorations(true)', function () {
      it('if object is not visible (object.visible falsy), should remove each decorations', function () {
        objWithDecorations.visible = false;

        objWithDecorations.showDecorations(true);

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      it('should call object.updateDecorations(true)', function () {
        jest.spyOn(objWithDecorations, 'updateDecorations');
        objWithDecorations.showDecorations(true);

        expect(objWithDecorations.updateDecorations).toHaveBeenCalledWith(true);
      });

      it('should always show length decorations for dimension lines even when showSegmentLengths is never', function () {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ showSegmentLength: SegmentLengths.showNever } as CanvasSettings));

        const dimensionLine = {
          type: AnnotationType.line,
          groupType: AnnotationGroupType.dimension,
          visible: true,
          canvas: { add: jest.fn().mockName('dimensionLine canvas add') },
        } as any;

        const lengthText = {
          specialType: DecorationSpecialTypes.lengthDecoration,
          persist: true,
          isVisible: false,
          visible: false,
          hidden: true,
          set: jest.fn().mockName('decoration.set'),
        } as any;

        decoration.attach(dimensionLine, lengthText, true, 'ft');

        dimensionLine.showDecorations(true);

        expect(dimensionLine.canvas.add).toHaveBeenCalledWith(lengthText);
        expect(lengthText.visible).toBe(true);
        expect(lengthText.isVisible).toBe(true);
        expect(lengthText.hidden).toBe(false);
      });

      describe('if object is visible (object.visible truthy)', function () {
        beforeEach(function () {
          objWithDecorations.visible = true;
          jest.spyOn(ObjectUtils, 'remove').mockClear();
        });

        it('if object is already visible (decoration.isVisible truthy), should do nothing', function () {
          objWithDecorations.isVisible = true;

          objWithDecorations.showDecorations(true);

          expect(ObjectUtils.remove).not.toHaveBeenCalled();
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
        });

        describe('if object is NOT already visible (decoration.isVisible falsy)', function () {
          beforeEach(function () {
            objWithDecorations.isVisible = false;
          });

          it('if cannot show decoration, should do nothing', function () {
            objWithDecorations.counted = false;
            objWithDecorations.adder = 0;
            objWithDecorations.elevation = 0;
            decorations[0].persist = false;
            decorations[1].persist = false;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
          });

          it('show adder decoration', function () {
            objWithDecorations.adder = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showAlways } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.adderDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('show yellow arrow when linkDecoration', function () {
            objWithDecorations.adder = 1;
            objWithDecorations.text = '3';
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.linkDecoration;
            decorations[0].persist = true;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('skip adder decoration', function () {
            objWithDecorations.adder = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.adderDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('hide adder decoration when showVerticalLengths is "never" even when selected', function () {
            objWithDecorations.adder = 1;
            objWithDecorations.visibleDecorations = true;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showNever } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.adderDecoration;

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('hide elevation decoration when showVerticalLengths is "never" even when selected', function () {
            objWithDecorations.elevation = 1;
            objWithDecorations.visibleDecorations = true;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showNever } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.elevationDecoration;

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show length decoration when showSegmentLengths is "always" even when show=false (persist override)', function () {
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showSegmentLength: SegmentLengths.showAlways } as CanvasSettings));
            decorations[0].persist = true;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.lengthDecoration;
            decorations[0].isVisible = true;

            objWithDecorations.showDecorations(false);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
          });

          it('show length decoration when showSegmentLengths is "always" and object is selected', function () {
            objWithDecorations.counted = true;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showSegmentLength: SegmentLengths.showAlways } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.lengthDecoration;

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);
            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('show length decoration when showSegmentLengths is "whenSelected" and object is selected', function () {
            objWithDecorations.counted = true;
            objWithDecorations.visibleDecorations = true;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showSegmentLength: SegmentLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.lengthDecoration;

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);
            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('hide length decoration when showSegmentLengths is "never"', function () {
            objWithDecorations.counted = true;
            objWithDecorations.visibleDecorations = true;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showSegmentLength: SegmentLengths.showNever } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.lengthDecoration;

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show elevation decoration', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showAlways } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.elevationDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('show text decoration when showPointText is "always"', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showPointText: PointTexts.showAlways } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = 'textDecoration';

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('hide text decoration when point text is hidden via the toolbar toggle even if showPointText is "always"', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showPointText: PointTexts.showAlways } as CanvasSettings));
            (sharedGraphicalTakeoffFacade.isPointTextHidden as ReturnType<typeof signal<boolean>>).set(true);

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = 'textDecoration';

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).not.toHaveBeenCalledWith(decorations[0]);
            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show text decoration when showPointText is "whenSelected" and object is selected', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showPointText: PointTexts.showWhenSelected } as CanvasSettings));
            objWithDecorations.visibleDecorations = true;

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = 'textDecoration';

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);
          });

          it('hide text decoration when showPointText is "whenSelected" and object is not selected', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showPointText: PointTexts.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = 'textDecoration';

            objWithDecorations.showDecorations(true);

            expect(objWithDecorations.canvas.add).not.toHaveBeenCalledWith(decorations[0]);
            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('skip elevation decoration', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.elevationDecoration;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
            expect(decorations[0].hidden).toBe(true);
          });

          it('show cross point decoration (no flatten)', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.crossPoint;

            objWithDecorations.showDecorations(true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);

            expect(decorations[0].sendToBack).not.toHaveBeenCalled();
          });

          it('show cross point decoration (and flatten)', function () {
            objWithDecorations.elevation = 1;
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.decorations.length = 1;
            decorations[0].specialType = DecorationSpecialTypes.crossPoint;

            objWithDecorations.showDecorations(true, true);

            expect(ObjectUtils.remove).not.toHaveBeenCalled();
            expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);

            expect(decorations[0].visible).toBe(true);
            expect(decorations[0].isVisible).toBe(true);
            expect(decorations[0].hidden).toBe(false);

            expect(decorations[0].sendToBack).toHaveBeenCalled();
          });
        });
      });
    });

    describe('showDecorations(false)', function () {
      it('if object is not visible (object.visible falsy), should remove each decorations', function () {
        objWithDecorations.visible = false;

        objWithDecorations.showDecorations(false);

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      describe('if object is visible (object.visible truthy)', function () {
        beforeEach(function () {
          objWithDecorations.visible = true;

          objWithDecorations.decorations.length = 1;

          jest.spyOn(ObjectUtils, 'remove').mockClear();
        });

        it('if decoration is cross point, should do nothing', function () {
          decorations[0].specialType = DecorationSpecialTypes.crossPoint;

          objWithDecorations.showDecorations(false);

          expect(ObjectUtils.remove).not.toHaveBeenCalled();
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
        });

        describe('if decoration persists', function () {
          beforeEach(function () {
            decorations[0].persist = true;
          });

          describe('if showing adder and elevation', function () {
            beforeEach(function () {
              jest
                .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
                .mockImplementation(signal({ showVerticalLength: VerticalLengths.showAlways } as CanvasSettings));
              decorations[0].specialType = DecorationSpecialTypes.adderDecoration;
            });

            it('should show decoration if it is NOT visible', function () {
              decorations[0].isVisible = false;

              objWithDecorations.showDecorations(false);

              expect(objWithDecorations.canvas.add).toHaveBeenCalledWith(decorations[0]);
              expect(ObjectUtils.remove).not.toHaveBeenCalled();

              expect(decorations[0].visible).toBe(true);
              expect(decorations[0].isVisible).toBe(true);
            });

            it('should do nothing if it is visible', function () {
              decorations[0].isVisible = true;

              objWithDecorations.showDecorations(false);

              expect(ObjectUtils.remove).not.toHaveBeenCalled();
              expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();
            });
          });

          it('should hide decoration, if not showing adder and elevation', function () {
            jest
              .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
              .mockImplementation(signal({ showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings));

            objWithDecorations.showDecorations(false);

            expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
            expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

            expect(decorations[0].visible).toBe(false);
            expect(decorations[0].isVisible).toBe(false);
          });
        });

        it('should hide decoration, if it does NOT persist', function () {
          decorations[0].persist = false;

          objWithDecorations.showDecorations(false);

          expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
          expect(objWithDecorations.canvas.add).not.toHaveBeenCalled();

          expect(decorations[0].visible).toBe(false);
          expect(decorations[0].isVisible).toBe(false);
        });
      });
    });

    describe('removeDecorations()', function () {
      it('should remove each decoration', function () {
        objWithDecorations.removeDecorations();

        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[0]);
        expect(ObjectUtils.remove).toHaveBeenCalledWith(decorations[1]);
      });

      it('should clear obj.decorations', function () {
        objWithDecorations.removeDecorations();

        expect(objWithDecorations.decorations.length).toBe(0);
      });
    });
  });

  describe('getDecorationBindingPoint', function () {
    it('happy', function () {
      const obj = {
        left: 5,
        top: 11,
      } as FabricObjectWith<'decorations'>;
      const decorationObj = { offset: 0, position: '' } as FabricDecoration;

      const result = decoration.getDecorationBindingPoint(obj, decorationObj);

      expect(result.x).toEqual(5);
      expect(result.y).toEqual(11);
    });

    it('should add group coords offset', function () {
      annotationObjectInfo.getAbsoluteCoordsOffset = jest.fn().mockReturnValue({
        left: 4,
        top: 32,
      });
      const obj = {
        left: 5,
        top: 11,
      } as FabricObjectWith<'decorations'>;
      const decorationObj = { offset: 0, position: '' } as FabricDecoration;

      const result = decoration.getDecorationBindingPoint(obj, decorationObj);

      expect(result.x).toEqual(9);
      expect(result.y).toEqual(43);
    });
  });

  describe('drawCrossPoint', () => {
    beforeEach(() => {
      jest.spyOn(fabric, 'Line').mockClear().mockImplementation();
    });

    it('should return two fabric Lines', () => {
      const results = Decoration.drawCrossPoint(1, 1, 1, null);

      expect(results.line1).toBeDefined();
      expect(results.line2).toBeDefined();
    });

    it('should set identical lineOptions for both lines', () => {
      const lineOptions = {
        fill: 'rgba(15, 15, 15, 0.77)',
        stroke: 'rgba(15, 15, 15, 0.77)',
        strokeDashArray: null,
        strokeWidth: 2,
        originX: 'center',
        originY: 'center',
        selectable: false,
        locked: true,
        isBehind: false,
        specialType: 'crossPoint',
        position: 'center',
      } as any;

      const lineSpy = jest.spyOn(fabric, 'Line');

      Decoration.drawCrossPoint(1, 1, 1, null);

      expect(lineSpy).toHaveBeenCalledTimes(2);
      expect(lineSpy.mock.calls[0][1]).toEqual(lineOptions);
      expect(lineSpy.mock.lastCall[1]).toEqual(lineOptions);
    });

    it('should set expected x,y coordinates for the two lines', () => {
      const multiplier = 2.5;
      const x = 2;
      const y = 4;
      const radius = 5;
      const line1Coords = [
        x - radius * multiplier,
        y + radius * multiplier,
        x + radius * multiplier,
        y - radius * multiplier,
      ];
      const line2Coords = [
        x + radius * multiplier,
        y + radius * multiplier,
        x - radius * multiplier,
        y - radius * multiplier,
      ];

      const lineSpy = jest.spyOn(fabric, 'Line');

      Decoration.drawCrossPoint(x, y, radius, null);

      expect(lineSpy).toHaveBeenCalledTimes(2);
      expect(lineSpy.mock.calls[0][0]).toEqual(line1Coords);
      expect(lineSpy.mock.lastCall[0]).toEqual(line2Coords);
    });
  });

  describe('drawLink', () => {
    it('should have special type', () => {
      const results = Decoration.drawLink({ position: 'left', multiDrawingLink: <any>{} });
      expect(results.specialType).toEqual(DecorationSpecialTypes.linkDecoration);
      expect(results.fill).toEqual('#FFBE00');
    });
  });

  describe('drawLengthText', () => {
    it('should have initial text empty', () => {
      fabric.LengthDecoration = jest.fn(function (text) {
        this.text = text;
      }) as any;

      const results = decoration.drawLengthText();
      expect(results.text).toEqual('');
    });
  });

  describe('updateDecorationText', () => {
    it('should return length text for length decoration', () => {
      const obj = { length: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.lengthDecoration,
        text: '13.37ft',
      } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14ft');

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('3.14ft');
    });

    it('should return length text for length decoration with custom uoM', () => {
      const obj = { length: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.lengthDecoration,
        text: '13.37m',
      } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14m');

      const result = decoration.updateDecorationText(obj, decorationObj, 'm');

      expect(result).toBe('3.14m');
      expect(localizationUtilities.localizeNumber).toHaveBeenCalledWith(3.14, 'm');
    });

    it('should return area text for area decoration', () => {
      const obj = { area: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = { specialType: DecorationSpecialTypes.areaDecoration, text: '13.37ft' } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14ft');

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('3.14ft');
    });

    it('should return area text for area decoration with custom uoM', () => {
      const obj = { area: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = { specialType: DecorationSpecialTypes.areaDecoration, text: '13.37m' } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14m');

      const result = decoration.updateDecorationText(obj, decorationObj, 'm');

      expect(result).toBe('3.14m');
      expect(localizationUtilities.localizeNumber).toHaveBeenCalledWith(3.14, 'm');
    });

    it('should return adder text for adder decoration', () => {
      const obj = { adder: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.adderDecoration,
        text: '13.37ft',
      } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14ft');

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('3.14ft');
    });

    it('should return adder text for adder decoration with custom uoM', () => {
      const obj = { adder: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.adderDecoration,
        text: '13.37m',
      } as FabricDecoration;

      localizationUtilities.localizeNumber = jest.fn().mockReturnValue('3.14m');

      const result = decoration.updateDecorationText(obj, decorationObj, 'm');

      expect(result).toBe('3.14m');
      expect(localizationUtilities.localizeNumber).toHaveBeenCalledWith(3.14, 'm');
    });

    it('should return existing text for elevation decoration', () => {
      const obj = { elevation: 3.14 } as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.elevationDecoration,
        text: '13.37ft',
      } as FabricDecoration;

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('13.37ft');
    });

    it('should return existing text for text decoration', () => {
      const obj = {} as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.textDecoration,
        text: 'existing text',
      } as FabricDecoration;

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('existing text');
    });

    it('should return existing text for link decoration', () => {
      const obj = {} as FabricObjectWith<'decorations'>;
      const decorationObj = {
        specialType: DecorationSpecialTypes.linkDecoration,
        text: 'existing text',
      } as FabricDecoration;

      const result = decoration.updateDecorationText(obj, decorationObj);

      expect(result).toBe('existing text');
    });
  });

  describe('bindObjectDecorations', () => {
    beforeEach(() => {
      jest
        .spyOn(Decoration, 'drawText')
        .mockImplementation(
          (text: string, options) =>
            Object.assign(
              { specialType: 'textDecoration', text: text, set: jest.fn().mockName('decoration.set') },
              options
            ) as FabricDecoration<fabric.Text>
        );

      jest
        .spyOn(Decoration, 'drawAdderText')
        .mockImplementation((text: string, options) =>
          Object.assign(
            { specialType: 'textDecoration', text: text, set: jest.fn().mockName('decoration.set') },
            options
          )
        );

      jest.spyOn(Decoration, 'drawLink').mockImplementation((options) =>
        Object.assign(
          {
            specialType: 'textDecoration',
            set: jest.fn().mockName('decoration.set'),
            setCoords: jest.fn().mockName('decoration.setCoords'),
          },
          options
        )
      );

      jest.spyOn(Decoration, 'drawElevationText').mockImplementation((value: number, uom: string) => {
        return {
          specialType: 'elevationDecoration',
          text: value > 0 ? '+' : '' + value + uom,
          set: jest.fn().mockName('decoration.set'),
        } as any;
      });

      jest
        .spyOn(Decoration, 'drawCrossPoint')
        .mockImplementation((x: number, y: number, radius: number, style: any) => {
          const options = {
            fill: 'rgba(15, 15, 15, 0.77)',
            stroke: 'rgba(15, 15, 15, 0.77)',
            strokeDashArray: style,
            strokeWidth: 2,
            originX: 'center',
            originY: 'center',
            selectable: false,
            locked: true,
            isBehind: false,
            specialType: 'crossPoint',
            position: 'center',
          } as any;

          const line1 = new fabric.Line([1, 3, 5, 7], options) as FabricDecoration<fabric.Line>;
          const line2 = new fabric.Line([2, 4, 6, 8], options) as FabricDecoration<fabric.Line>;
          return { line1, line2 };
        });

      jest.spyOn(decoration, 'attach');
      jest.spyOn(decoration, 'drawLengthText');
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showPointText: PointTexts.showAlways,
          showVerticalLength: VerticalLengths.showAlways,
          showSegmentLength: SegmentLengths.showAlways,
        } as CanvasSettings)
      );
    });

    it('should pass scale abbreviation as uoM to bindDecoration', () => {
      const annotationObject = {
        type: AnnotationType.circle,
        id: 'aid',
        adder: 5,
        showDecorations: jest.fn() as any,
        updateDecorations: jest.fn() as any,
      } as FabricLengthTakeoffCircleAnnotation & Decorated;

      const scale = { drawingUoM: { abbreviation: 'm' } } as Scale;
      decoration.bindObjectDecorations([annotationObject], scale);

      expect(decoration.attach).toHaveBeenCalledWith(annotationObject, expect.anything(), true, 'm');
    });

    it('should not call drawText as pointText is null', () => {
      const annotationObject = {
        type: AnnotationType.circle,
        id: 'aid',
        pointText: null,
        showDecorations: jest.fn() as any,
        updateDecorations: jest.fn() as any,
      } as FabricLengthTakeoffCircleAnnotation & Decorated;

      decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

      expect(decoration.attach).not.toHaveBeenCalled();
      expect(Decoration.drawText).not.toHaveBeenCalled();
    });

    it('should draw pointText with default fill and background on top-right when no adder exists', () => {
      const annotationObject = {
        type: AnnotationType.circle,
        id: 'aid',
        pointText: 'sample text',
        showDecorations: jest.fn() as any,
        updateDecorations: jest.fn() as any,
      } as FabricLengthTakeoffCircleAnnotation & Decorated;

      decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'top-right',
        backgroundColor: '#ffffff',
        fill: '#000000',
      });
    });

    it('should draw pointText with provided fill and background colors', () => {
      const annotationObject = {
        type: AnnotationType.circle,
        id: 'aid',
        pointText: 'sample text',
        pointTextBackground: '#fff000',
        pointTextColor: '#000fff',
        showDecorations: jest.fn() as any,
        updateDecorations: jest.fn() as any,
      } as FabricLengthTakeoffCircleAnnotation & Decorated;

      decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'top-right',
        backgroundColor: '#fff000',
        fill: '#000fff',
      });
    });

    it('should draw pointText on bottom-right when adder exists', () => {
      const annotationObject = {
        type: AnnotationType.circle,
        id: 'aid',
        pointText: 'sample text',
        adder: 5,
        showDecorations: jest.fn() as any,
        updateDecorations: jest.fn() as any,
      } as FabricLengthTakeoffCircleAnnotation & Decorated;

      decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'bottom-right',
        backgroundColor: '#ffffff',
        fill: '#000000',
      });
    });

    describe('bindDecoration', () => {
      beforeEach(() => {
        jest.clearAllMocks();
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ showPointText: PointTexts.showAlways } as CanvasSettings));
      });

      it('should call drawAdderText decoration when adder exists', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          adder: 5,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawAdderText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.showDecorations).toHaveBeenCalledWith(true);
      });

      it('should pass uoM parameter to attach when binding adder decoration', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          adder: 5,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'm' } } as Scale);

        expect(decoration.attach).toHaveBeenCalledWith(annotationObject, expect.anything(), true, 'm');
      });

      it('should pass uoM parameter to attach when binding length decoration', () => {
        const annotationObject = {
          type: AnnotationType.line,
          id: 'aid',
          groupType: AnnotationGroupType.dimension,
          sendBackwards: jest.fn() as any,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
          removeDecorations: jest.fn() as any,
          decorations: [{}],
        } as FabricDimensionLineAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'm' } } as Scale);

        expect(decoration.attach).toHaveBeenCalledWith(annotationObject, expect.anything(), true, 'm');
      });

      it('should not call drawAdderText decoration when no there is no adder exists', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          adder: 0,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawAdderText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.updateDecorations).not.toHaveBeenCalled();
      });

      it('should call drawText decoration when point text exists and to "bottom-right" when adder value is changed', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          pointText: 'sample text',
          adder: 5,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <Partial<FabricDecoration<fabric.Text>>>{
          position: 'bottom-right',
          backgroundColor: '#ffffff',
          fill: '#000000',
        });
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.showDecorations).toHaveBeenCalledWith(true);
      });

      it('should not call drawText decoration when point text not exists', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          pointText: null,
          adder: 0,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.updateDecorations).not.toHaveBeenCalled();
      });

      it('should attach but not call showDecorations for pointText when showPointText is "whenSelected"', () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ showPointText: PointTexts.showWhenSelected } as CanvasSettings));

        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          pointText: 'sample text',
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalledWith(annotationObject, expect.anything(), false);
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
      });

      it('should attach pointText decoration when showPointText is "never" but the toolbar toggle is showing', () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ showPointText: PointTexts.showNever } as CanvasSettings));
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          pointText: 'sample text',
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalledWith(annotationObject, expect.anything(), true);
        expect(annotationObject.showDecorations).toHaveBeenCalled();
      });

      it('should not attach pointText decoration when the toolbar toggle hides point text', () => {
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ showPointText: PointTexts.showAlways } as CanvasSettings));
        (sharedGraphicalTakeoffFacade.isPointTextHidden as ReturnType<typeof signal<boolean>>).set(true);
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          pointText: 'sample text',
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
      });

      it('should call drawLink decoration when linkRevisionId is not "PENDING"', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          multiDrawingLink: {
            linkRevisionId: 'id',
          },
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawLink).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.showDecorations).toHaveBeenCalledWith(true);

        const resultsForDrawLink = (Decoration.drawLink as jest.Mock).mock.results;
        const linkDecoration = resultsForDrawLink[0].value;
        expect(linkDecoration.setCoords).toHaveBeenCalled();
      });

      it('should not call drawLink decoration when linkRevisionId is "PENDING"', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          multiDrawingLink: {
            linkRevisionId: 'PENDING',
          },
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawLink).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.updateDecorations).not.toHaveBeenCalled();
      });

      it('should call drawLengthText decoration when type is "line" and belongs to dimensionLine groupType', () => {
        const annotationObject = {
          type: AnnotationType.line,
          id: 'aid',
          groupType: AnnotationGroupType.dimension,
          sendBackwards: jest.fn() as any,
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
          removeDecorations: jest.fn() as any,
          decorations: [{}],
        } as FabricDimensionLineAnnotation & Decorated;
        jest.spyOn(decoration, 'drawLengthText').mockImplementation();
        jest.spyOn(decoration, 'attach').mockImplementation();

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(decoration.drawLengthText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.showDecorations).toHaveBeenCalledWith(true);
        expect(annotationObject.sendBackwards).toHaveBeenCalled();
        expect(annotationObject.removeDecorations).toHaveBeenCalled();
      });

      it('should not set length decoration for a circle', () => {
        const annotationObject = {
          type: AnnotationType.circle,
          id: 'aid',
          sendToBack: () => {},
          showDecorations: jest.fn() as any,
          updateDecorations: jest.fn() as any,
          removeDecorations: jest.fn() as any,
          decorations: [{}],
        } as FabricLengthTakeoffCircleAnnotation & Decorated;

        decoration.bindObjectDecorations([annotationObject], { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(decoration.drawLengthText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.updateDecorations).not.toHaveBeenCalled();
      });

      describe('when showSegmentLengths is set to "always"', () => {
        beforeEach(() => {
          jest
            .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
            .mockImplementation(signal({ showSegmentLength: SegmentLengths.showAlways } as CanvasSettings));
        });

        it('should set length decoration for a non-iso counted length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).toHaveBeenCalled();
          expect(decoration.attach).toHaveBeenCalledWith(line, expect.any(Object), true, 'ft');
          expect(line.showDecorations).toHaveBeenCalledWith(true);
        });

        it('should not set length decoration for an iso length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: true,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).not.toHaveBeenCalled();
          expect(decoration.attach).not.toHaveBeenCalled();
          expect(line.showDecorations).not.toHaveBeenCalled();
        });

        it('should not set length decoration for an uncounted length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: false,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).not.toHaveBeenCalled();
          expect(decoration.attach).not.toHaveBeenCalled();
          expect(line.showDecorations).not.toHaveBeenCalled();
        });

        it('should not set length decoration for a line highlighter line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lineHighlighter,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLineHighlighterLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).not.toHaveBeenCalled();
          expect(decoration.attach).not.toHaveBeenCalled();
          expect(line.showDecorations).not.toHaveBeenCalled();
        });
      });

      describe('when showSegmentLengths is set to "whenSelected"', () => {
        beforeEach(() => {
          jest
            .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
            .mockImplementation(signal({ showSegmentLength: SegmentLengths.showWhenSelected } as CanvasSettings));
        });

        it('should attach length decoration but not call showDecorations for a non-iso counted length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).toHaveBeenCalled();
          expect(decoration.attach).toHaveBeenCalledWith(line, expect.any(Object), false, 'ft');
          expect(line.showDecorations).not.toHaveBeenCalled();
        });

        it('should not set length decoration for an iso length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: true,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).not.toHaveBeenCalled();
          expect(decoration.attach).not.toHaveBeenCalled();
          expect(line.showDecorations).not.toHaveBeenCalled();
        });
      });

      describe('when showSegmentLengths is set to "never"', () => {
        beforeEach(() => {
          jest
            .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
            .mockImplementation(signal({ showSegmentLength: SegmentLengths.showNever } as CanvasSettings));
        });

        it('should not attach length decoration for a non-iso counted length takeoff line', () => {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).not.toHaveBeenCalled();
          expect(decoration.attach).not.toHaveBeenCalled();
          expect(line.showDecorations).not.toHaveBeenCalled();
        });

        it('should show length decoration when it is being created', function () {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          decoration.setSessionOverrides({ showSegmentLengths: 'always' });

          decoration.bindObjectDecorations([line], { drawingUoM: { abbreviation: 'ft' } } as Scale);

          expect(decoration.drawLengthText).toHaveBeenCalled();
          expect(decoration.attach).toHaveBeenCalledWith(line, expect.any(Object), true, 'ft');
          expect(line.showDecorations).toHaveBeenCalledWith(true);
        });

        it('should apply and clear session overrides when binding for export', function () {
          const line = {
            type: AnnotationType.line,
            id: 'aid',
            groupType: AnnotationGroupType.lengthTakeoff,
            isIsometric: false,
            counted: true,
            showDecorations: jest.fn() as any,
            sendBackwards: jest.fn() as any,
          } as FabricLengthTakeoffLineAnnotation & Decorated;

          jest.spyOn(decoration, 'setSessionOverrides');
          jest.spyOn(decoration, 'clearSessionOverrides');

          decoration.bindObjectDecorationsForExport([line], { drawingUoM: { abbreviation: 'ft' } } as Scale, {
            showSegmentLengths: 'always',
          });

          expect(decoration.setSessionOverrides).toHaveBeenCalledWith({ showSegmentLengths: 'always' });
          expect(decoration.drawLengthText).toHaveBeenCalled();
          expect(decoration.attach).toHaveBeenCalledWith(line, expect.any(Object), true, 'ft');
          expect(line.showDecorations).toHaveBeenCalledWith(true);
          expect(decoration.clearSessionOverrides).toHaveBeenCalled();
        });
      });
    });

    describe('bindElevationIndicator', () => {
      beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(Decoration, 'drawElevationText').mockImplementation();
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
          signal({
            showPointText: PointTexts.showAlways,
            showVerticalLength: VerticalLengths.showAlways,
            showSegmentLength: SegmentLengths.showAlways,
          } as CanvasSettings)
        );
      });

      it('should decorate and bind elevation indicator when elevation exists', () => {
        const annotationObjects = [
          {
            type: AnnotationType.circle,
            id: 'aid',
            showDecorations: jest.fn() as any,
            updateDecorations: jest.fn() as any,
            removeDecorations: jest.fn() as any,
            elevation: 50,
            ordinal: 3,
            decorations: [{}],
          } as FabricLengthTakeoffCircleAnnotation & Decorated,
        ];
        jest.spyOn(decoration, 'attach').mockImplementation();

        decoration.bindObjectDecorations(annotationObjects, { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawCrossPoint).toHaveBeenCalled();
        expect(Decoration.drawElevationText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObjects[0].showDecorations).toHaveBeenCalledWith(true, false);
      });

      it('should not decorate and bind elevation indicator when elevation not exists', () => {
        const annotationObjects = [
          {
            type: AnnotationType.circle,
            id: 'aid',
            showDecorations: jest.fn() as any,
            updateDecorations: jest.fn() as any,
            removeDecorations: jest.fn() as any,
            elevation: 0,
            ordinal: 3,
            decorations: [{}],
          } as FabricLengthTakeoffCircleAnnotation & Decorated,
        ];

        decoration.bindObjectDecorations(annotationObjects, { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawCrossPoint).not.toHaveBeenCalled();
        expect(Decoration.drawElevationText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObjects[0].showDecorations).not.toHaveBeenCalledWith(true, false);
        expect(annotationObjects[0].updateDecorations).not.toHaveBeenCalledWith(false);
      });

      it('should not drawCrossPoint when ordinal is 1', () => {
        const annotationObjects = [
          {
            type: AnnotationType.circle,
            id: 'aid',
            showDecorations: jest.fn() as any,
            updateDecorations: jest.fn() as any,
            elevation: 50,
            ordinal: 1,
            decorations: [],
          } as FabricLengthTakeoffCircleAnnotation & Decorated,
        ];
        jest.spyOn(decoration, 'attach').mockImplementation();

        decoration.bindObjectDecorations(annotationObjects, { drawingUoM: { abbreviation: 'ft' } } as Scale);

        expect(Decoration.drawCrossPoint).not.toHaveBeenCalled();
      });
    });
  });
});
