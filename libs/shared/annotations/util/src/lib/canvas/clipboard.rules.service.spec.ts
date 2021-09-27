import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import AnnotationsHelper from '../../../test/helpers/annotations/annotations-helper.spec';
import { ClipboardRulesService } from './clipboard.rules.service';
import { AnnotationsConstants } from './../config/annotation-constants';
import { RuleResultFactory } from './../rule-result';
import ObjectValidator from './../object.validator';
import { ObjectUtils } from './../utilities.object';

describe('ClipboardRulesService', () => {
  let clipboardRulesService: ClipboardRulesService, ruleResultFactory: RuleResultFactory;

  const translocoServiceStub: TranslocoService = <any>{
    translate: () => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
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

    spyOn(ObjectUtils, 'getObjectsOfObject').and.callFake(() => spyResult.ObjectUtils.getObjectsOfObject);
    spyOn(ObjectValidator, 'isValidScale').and.callFake(() => spyResult.ObjectValidator.isValidScale);
    spyOn(translocoServiceStub, 'translate').and.callFake((translationkey: any) => translationkey);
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
      [
        AnnotationsConstants.GROUP_TYPE.arrow,
        AnnotationsConstants.GROUP_TYPE.connectedLine,
        AnnotationsConstants.GROUP_TYPE.dimensionLine,
        AnnotationsConstants.GROUP_TYPE.highlighter,
        AnnotationsConstants.GROUP_TYPE.highlighterLine,
        AnnotationsConstants.GROUP_TYPE.legend,
        AnnotationsConstants.GROUP_TYPE.linkedView,
        AnnotationsConstants.GROUP_TYPE.pointGroup,
        AnnotationsConstants.GROUP_TYPE.connectedPolygon,
        AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
        AnnotationsConstants.GROUP_TYPE.polygonWorkspaceCircle,
        AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
        AnnotationsConstants.GROUP_TYPE.searchBox,
        AnnotationsConstants.GROUP_TYPE.searchResults,
        
      ].forEach((groupType) => {
        it(`should return "failed" for groupType = '${groupType}'`, () => {
          const annotation = AnnotationsHelper.generateAnnotationObject({ groupType });

          spyResult.ObjectUtils.getObjectsOfObject = [annotation];

          expect(JSON.stringify(clipboardRulesService.groupTypeAllowsCopy(annotation))).toEqual(
            JSON.stringify(
              ruleResultFactory.failed('canvas.copy-paste.rulesWarningMessages.copyNotSupportedForSelectedAnnotations')
            )
          );

          expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotation);
        });
      });

      [
        AnnotationsConstants.GROUP_TYPE.polygonCircle,
        AnnotationsConstants.GROUP_TYPE.connectedPolygon,
        AnnotationsConstants.GROUP_TYPE.circle,
        AnnotationsConstants.GROUP_TYPE.rectangle,
        AnnotationsConstants.GROUP_TYPE.stickyNote,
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
      [AnnotationsConstants.GROUP_TYPE.connectedLine, AnnotationsConstants.GROUP_TYPE.highlighterLine].forEach(
        (groupType) => {
          it(`should return "failed" for groupType = ${groupType} if there are selected less then 1 circle`, () => {
            const annotations = [AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' })];

            spyResult.ObjectUtils.getObjectsOfObject = annotations;

            expect(JSON.stringify(clipboardRulesService.objectsAllowCopy(annotations[0]))).toEqual(
              JSON.stringify(ruleResultFactory.failed('canvas.copy-paste.rulesWarningMessages.selectMinimumTwoPoints'))
            );

            expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotations[0]);
          });
        }
      );

      [AnnotationsConstants.GROUP_TYPE.connectedLine, AnnotationsConstants.GROUP_TYPE.highlighterLine].forEach(
        (groupType) => {
          it(`should return "failed" for groupType = ${groupType} if there are selected multi-page run points`, () => {
            const annotations = [
              AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle' }),
              AnnotationsHelper.generateAnnotationObject({ groupType, type: 'line' }),
              AnnotationsHelper.generateAnnotationObject({ groupType, type: 'circle', multiDrawingLink: {} }),
            ];

            spyResult.ObjectUtils.getObjectsOfObject = annotations;

            expect(JSON.stringify(clipboardRulesService.objectsAllowCopy(annotations[0]))).toEqual(
              JSON.stringify(
                ruleResultFactory.failed('canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints')
              )
            );

            expect(ObjectUtils.getObjectsOfObject).toHaveBeenCalledWith(annotations[0]);
          });
        }
      );

      [AnnotationsConstants.GROUP_TYPE.connectedLine, AnnotationsConstants.GROUP_TYPE.highlighterLine].forEach(
        (groupType) => {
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
        }
      );
    });
  });

  describe('paste', () => {
    describe('isValidScale', () => {
      [true, false].forEach((isValidScale) => {
        it(`should return ${isValidScale ? 'passed' : 'failed'} if the scale is ${
          isValidScale ? 'valid' : 'invalid'
        }`, () => {
          spyResult.ObjectValidator.isValidScale = isValidScale;
          const scale = {};

          expect(JSON.stringify(clipboardRulesService.isValidScale(scale))).toEqual(
            JSON.stringify(
              isValidScale
                ? ruleResultFactory.success()
                : ruleResultFactory.failed(
                    'canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithInvalidScale'
                  )
            )
          );

          expect(ObjectValidator.isValidScale).toHaveBeenCalledWith(scale);
        });
      });
    });

    describe('scaleAllowsObjectsPasted', function () {
      it('should return "failed" if paste non iso annotations on active drawing with isometric scale', function () {
        const scale = { scaleType: 'NoScale' };
        const annotation = AnnotationsHelper.generateAnnotationObject();

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(
            ruleResultFactory.failed('canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithIsometricScale')
          )
        );
      });

      it('should return "failed" if paste iso annotations on active drawing with non-isometric scale', function () {
        const scale = { scaleType: 'Scaled' };
        const annotation: any = AnnotationsHelper.generateAnnotationObject();
        annotation.isIsometric = true;

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(
            ruleResultFactory.failed(
              'canvas.copy-paste.rulesWarningMessages.cannotPasteIsometricAnnotationOnScaledDrawing'
            )
          )
        );
      });

      it('should return "passed" if paste annotations on active drawing with non-isometric scale', function () {
        const scale = { scaleType: 'Scaled' };
        const annotation = AnnotationsHelper.generateAnnotationObject();

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(ruleResultFactory.success())
        );
      });

      it('should return "passed" if paste iso annotations on active drawing with isometric scale', function () {
        const scale = { scaleType: 'NoScale' };
        const annotation: any = AnnotationsHelper.generateAnnotationObject();
        annotation.isIsometric = true;

        expect(JSON.stringify(clipboardRulesService.scaleAllowsObjectsPasted(scale, [annotation]))).toEqual(
          JSON.stringify(ruleResultFactory.success())
        );
      });
    });
  });
});
