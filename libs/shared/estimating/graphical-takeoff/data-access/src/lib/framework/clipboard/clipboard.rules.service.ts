import { Injectable } from '@angular/core';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { ObjectUtils } from '../core/utilities.object';
import { RuleResult, RuleResultFactory } from './rule-result';

@Injectable({
  providedIn: 'root',
})
export class ClipboardRulesService {
  constructor(
    private ruleResultFactory: RuleResultFactory,
    private translocoService: TranslocoService
  ) {}

  isValidObject(any: any): RuleResult {
    if (!any) {
      return this.ruleResultFactory.failed();
    }
    return this.ruleResultFactory.success();
  }

  objectsAllowCopy(activeObject: any): RuleResult {
    const objects = ObjectUtils.getObjectsOfObject(activeObject);
    const hasMultiLink = objects.some((a: { multiDrawingLink: any }) => a.multiDrawingLink);

    switch (objects[0].groupType) {
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.lineHighlighter: {
        const canCopy = objects.filter((a: any) => a.type === AnnotationType.circle).length > 1;

        if (!canCopy) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate(
              'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.selectMinimumTwoPoints'
            )
          );
        }

        if (hasMultiLink) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate(
              'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints'
            )
          );
        }
        break;
      }

      case AnnotationGroupType.manualCountTakeoff:
        if (hasMultiLink) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate(
              'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints'
            )
          );
        }
        break;
    }

    return this.ruleResultFactory.success();
  }

  groupTypeAllowsCopy(objectGroup: any): RuleResult {
    const objects = ObjectUtils.getObjectsOfObject(objectGroup);

    const canCopy = objects.every(
      (obj: any) =>
        obj.groupType &&
        [
          AnnotationGroupType.areaTakeoff,
          AnnotationGroupType.arrow,
          AnnotationGroupType.circle,
          AnnotationGroupType.lengthTakeoff,
          AnnotationGroupType.polygon,
          AnnotationGroupType.dimension,
          AnnotationGroupType.freehandHighlighter,
          AnnotationGroupType.lineHighlighter,
          AnnotationGroupType.pen,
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
        ].includes(obj.groupType)
    );

    if (!canCopy) {
      return this.ruleResultFactory.failed(
        this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.copyNotSupportedForSelectedAnnotations'
        )
      );
    }
    return this.ruleResultFactory.success();
  }

  isValidScale(scale: Scale): RuleResult {
    if (!ObjectValidator.isValidScale(scale)) {
      return this.ruleResultFactory.failed(
        this.translocoService.translate(
          'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithInvalidScale'
        )
      );
    }
    return this.ruleResultFactory.success();
  }

  scaleAllowsObjectsPasted(scale: Scale, objects: Array<any>): RuleResult {
    const isIsometricDrawing = scale.scaleType === ScaleType.NoScale;
    const restrictedGroupTypes = [
      AnnotationGroupType.avoidanceArea,
      AnnotationGroupType.circle,
      AnnotationGroupType.dimension,
      AnnotationGroupType.pathway,
      AnnotationGroupType.polygon,
      AnnotationGroupType.rectangle,
    ];
    let reason: string;

    const canPaste = objects.every((obj) => {
      if (isIsometricDrawing) {
        const isRestrictedGroupType = restrictedGroupTypes.includes(obj.groupType);
        const cannotPasteRestrictedObjectsOnIsometricDrawing = isRestrictedGroupType || obj.endPoint;

        if (cannotPasteRestrictedObjectsOnIsometricDrawing) {
          reason = this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteRestrictedAnnotationOnIsometricDrawing'
          );
          return false;
        }
      } else {
        const cannotPasteIsometricObjectOnNonIsometricDrawing = obj.isIsometric;

        if (cannotPasteIsometricObjectOnNonIsometricDrawing) {
          reason = this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.canvas.copy-paste.rulesWarningMessages.cannotPasteIsometricAnnotationOnScaledDrawing'
          );
          return false;
        }
      }

      return true;
    });

    if (!canPaste) {
      return this.ruleResultFactory.failed(reason);
    }

    return this.ruleResultFactory.success();
  }
}
