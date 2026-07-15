import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import AnnotationsHelper from '../../../../../data-access/test/annotations/annotations-helper';
import { ObjectUtils } from '../core/utilities.object';
import { ClipboardRulesService } from './clipboard.rules.service';
import { RuleResultFactory } from './rule-result';

describe('ClipboardRulesService', () => {
  let clipboardRulesService: ClipboardRulesService, ruleResultFactory: RuleResultFactory;

  const translocoServiceStub: TranslocoService = <any>{
    translate: () => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }],
    });

    ruleResultFactory = TestBed.inject(RuleResultFactory);
    clipboardRulesService = TestBed.inject(ClipboardRulesService);
  });

  let spyResult: any;

  beforeEach(() => {
    spyResult = {
      ObjectUtils: {
        getObjectsOfObject: [],
      },
      ObjectValidator: {
        isValidScale: true,
      },
    };

    jest.spyOn(ObjectUtils, 'getObjectsOfObject').mockImplementation(() => spyResult.ObjectUtils.getObjectsOfObject);
    jest.spyOn(ObjectValidator, 'isValidScale').mockImplementation(() => spyResult.ObjectValidator.isValidScale);
    jest.spyOn(translocoServiceStub, 'translate').mockImplementation((translationkey: any) => translationkey);
  });

  it('should create an instance', () => {
    expect(clipboardRulesService).toBeTruthy();
  });

  describe('isValidObject', () => {
    [
      { object: null, message: 'failed' },
      { object: {}, message: 'passed' },
    ].forEach((item) => {
      it(`should return ${item.message} if the argument is ${JSON.stringify(item.object)}`, () => {
        expect(JSON.stringify(clipboardRulesService.isValidObject(item.object))).toEqual(
          JSON.stringify(item.message === 'passed' ? ruleResultFactory.success() : ruleResultFactory.failed())
        );
      });
    });
  });

  describe('copy', () => {
    describe('groupTypeAllowsCopy', () => {
      [MiscFabricGroupType.legend, AnnotationGroupType.linkedView, 'patternSearchBox'].forEach((groupType) => {
        it(`should return "failed" for groupType = '${groupType}'`, () => {
          const annotation = AnnotationsHelper.generateAnnotationObject({ groupType });

          spyResult.ObjectUtils.getObjectsOfObject = [annotation];

          expect(JSON.stringify(clipboardRulesService.groupTypeAllowsCopy(annotation))).toEqual(
            JSON.stringify(
              ruleResultFactory.failed(
                'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.copyNotSupportedForSelectedAnnotations'
              )
            )
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotation);
        });
      });

      [
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.circle,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.polygon,
        AnnotationGroupType.dimension,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.pen,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.manualCountTakeoff,
        MiscFabricGroupType.polygonCircle,
        AnnotationGroupType.polygonWorkspace,
        MiscFabricGroupType.polygonWorkspaceCircle,
        MiscFabricGroupType.avoidanceAreaCircle,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.note,
        AnnotationGroupType.pathway,
        AnnotationGroupType.avoidanceArea,
      ].forEach((groupType) => {
        it(`should return "passed" for groupType = '${groupType}'`, () => {
          const annotation = AnnotationsHelper.generateAnnotationObject({ groupType });

          spyResult.ObjectUtils.getObjectsOfObject = [annotation];

          expect(JSON.stringify(clipboardRulesService.groupTypeAllowsCopy(annotation))).toEqual(
            JSON.stringify(ruleResultFactory.success())
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotation);
        });
      });
    });

    describe('objectsAllowCopy', () => {
      [AnnotationGroupType.lengthTakeoff, AnnotationGroupType.lineHighlighter].forEach((groupType) => {
        it(`should return "failed" for groupType = ${groupType} if there are selected less then 1 circle`, () => {
          const annotations = [AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' })];

          spyResult.ObjectUtils.getObjectsOfObject = annotations;

          expect(JSON.stringify(clipboardRulesService.objectsAllowCopy(annotations[0]))).toEqual(
            JSON.stringify(
              ruleResultFactory.failed(
                'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.selectMinimumTwoPoints'
              )
            )
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotations[0]);
        });
      });

      [
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.lineHighlighter,
      ].forEach((groupType) => {
        it(`should return "failed" for groupType = ${groupType} if there are selected multi-page run points`, () => {
          const annotations = [
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' }),
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'line' }),
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle', multiDrawingLink: {} }),
          ];

          spyResult.ObjectUtils.getObjectsOfObject = annotations;

          expect(JSON.stringify(clipboardRulesService.objectsAllowCopy(annotations[0]))).toEqual(
            JSON.stringify(
              ruleResultFactory.failed(
                'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints'
              )
            )
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotations[0]);
        });
      });

      [AnnotationGroupType.lengthTakeoff, AnnotationGroupType.lineHighlighter].forEach((groupType) => {
        it(`should return "passed" for groupType = ${groupType} if there are selected minimum 2 circles`, () => {
          const annotations = [
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' }),
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'line' }),
            AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' }),
          ];

          spyResult.ObjectUtils.getObjectsOfObject = annotations;

          expect(JSON.stringify(clipboardRulesService.objectsAllowCopy(annotations[0]))).toEqual(
            JSON.stringify(ruleResultFactory.success())
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotations[0]);
        });
      });
    });
  });

  describe('paste', () => {
    describe('isValidScale', () => {
      [true, false].forEach((isValidScale) => {
        it(`should return ${isValidScale ? 'passed' : 'failed'} if the scale is ${
          isValidScale ? 'valid' : 'invalid'
        }`, () => {
          spyResult.ObjectValidator.isValidScale = isValidScale;
          const scale: Scale = {} as Scale;

          expect(JSON.stringify(clipboardRulesService.isValidScale(scale))).toEqual(
            JSON.stringify(
              isValidScale
                ? ruleResultFactory.success()
                : ruleResultFactory.failed(
                    'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithInvalidScale'
                  )
            )
          );

          expect(ObjectValidator.isValidScale).toHaveBeenCalledWith(scale as Scale);
        });
      });
    });

    describe('scaleAllowsObjectsPasted', () => {
      [
        AnnotationGroupType.avoidanceArea,
        AnnotationGroupType.circle,
        AnnotationGroupType.dimension,
        AnnotationGroupType.pathway,
        AnnotationGroupType.polygon,
        AnnotationGroupType.rectangle,
      ].forEach((groupType) => {
        it(`should return "failed" when paste restricted group annotation = "${groupType}" on isometric drawing`, () => {
          const scale: Scale = { scaleType: ScaleType.NoScale } as Scale;
          const annotation = AnnotationsHelper.generateAnnotationObject({ groupType });

          expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
            JSON.stringify(
              ruleResultFactory.failed(
                'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteRestrictedAnnotationOnIsometricDrawing'
              )
            )
          );
        });
      });

      it('should return "failed" when paste endPoint annotation on isometric drawing', () => {
        const scale: Scale = { scaleType: ScaleType.NoScale } as Scale;
        const annotation: any = AnnotationsHelper.generateAnnotationObject({
          groupType: AnnotationGroupType.manualCountTakeoff,
        });
        annotation.endPoint = { name: 'endPoint' };

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(
            ruleResultFactory.failed(
              'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteRestrictedAnnotationOnIsometricDrawing'
            )
          )
        );
      });

      it('should return "passed" when paste non-restricted annotation on isometric drawing', () => {
        const scale: Scale = { scaleType: ScaleType.NoScale } as Scale;
        const annotation = AnnotationsHelper.generateAnnotationObject({ groupType: AnnotationGroupType.areaTakeoff });

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(ruleResultFactory.success())
        );
      });

      it('should return "failed" if paste iso annotations on active drawing with non-isometric scale', () => {
        const scale: Scale = { scaleType: ScaleType.Imperial } as Scale;
        const annotation: any = AnnotationsHelper.generateAnnotationObject();
        annotation.isIsometric = true;

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(
            ruleResultFactory.failed(
              'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteIsometricAnnotationOnScaledDrawing'
            )
          )
        );
      });

      it('should return "passed" if paste annotations on active drawing with non-isometric scale', () => {
        const scale: Scale = { scaleType: ScaleType.Imperial } as Scale;
        const annotation = AnnotationsHelper.generateAnnotationObject();

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(ruleResultFactory.success())
        );
      });
    });
  });
});
