import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { AnnotationsConstants } from './../config/annotation-constants';
import { RuleResult, RuleResultFactory } from './../rule-result';
import { ObjectValidator } from './../object.validator';
import { ObjectUtils } from './../utilities.object';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

@Injectable({
  providedIn: 'root',
})
export class ClipboardRulesService {
  constructor(private ruleResultFactory: RuleResultFactory, private translocoService: TranslocoService) {}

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
      case AnnotationsConstants.GROUP_TYPE.connectedLine:
      case AnnotationsConstants.GROUP_TYPE.highlighterLine: {
        const canCopy = objects.filter((a: any) => a.type === AnnotationsConstants.TYPE.circle).length > 1;

        if (!canCopy) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.selectMinimumTwoPoints')
          );
        }

        if (hasMultiLink) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints')
          );
        }
        break;
      }

      case AnnotationsConstants.GROUP_TYPE.pointGroup:
        if (hasMultiLink) {
          return this.ruleResultFactory.failed(
            this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints')
          );
        }
        break;
    }

    return this.ruleResultFactory.success();
  }

  groupTypeAllowsCopy(objectGroup: any): RuleResult {
    const objects = ObjectUtils.getObjectsOfObject(objectGroup);

    //const canCopy = objects.every((obj: any) => obj.groupType && !['legend', 'linkedView'].includes(obj.groupType));
    const canCopy = objects.every(
      (obj: any) =>
        obj.groupType &&
        [
          AnnotationsConstants.GROUP_TYPE.areaAnnotation,
          AnnotationsConstants.GROUP_TYPE.arrow,
          AnnotationsConstants.GROUP_TYPE.circle,
          AnnotationsConstants.GROUP_TYPE.connectedLine,
          AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          AnnotationsConstants.GROUP_TYPE.dimensionLine,
          AnnotationsConstants.GROUP_TYPE.highlighter,
          AnnotationsConstants.GROUP_TYPE.highlighterLine,
          AnnotationsConstants.GROUP_TYPE.pointGroup,
          AnnotationsConstants.GROUP_TYPE.polygonCircle,
          AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          AnnotationsConstants.GROUP_TYPE.polygonWorkspaceCircle,
          AnnotationsConstants.GROUP_TYPE.rectangle,
          AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
          AnnotationsConstants.GROUP_TYPE.searchResults,
          AnnotationsConstants.GROUP_TYPE.stickyNote,
        ].includes(obj.groupType)
    );

    if (!canCopy) {
      return this.ruleResultFactory.failed(
        this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.copyNotSupportedForSelectedAnnotations')
      );
    }
    return this.ruleResultFactory.success();
  }

  isValidScale(scale: any): RuleResult {
    if (!ObjectValidator.isValidScale(scale)) {
      return this.ruleResultFactory.failed(
        this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithInvalidScale')
      );
    }
    return this.ruleResultFactory.success();
  }

  scaleAllowsObjectsPasted(scale: any, objects: Array<any>): RuleResult {
    let reason: string;

    const canPaste = objects.every((obj) => {
      if (obj.isIsometric && scale.scaleType !== ScaleType.NoScale) {
        reason = this.translocoService.translate(
          'canvas.copy-paste.rulesWarningMessages.cannotPasteIsometricAnnotationOnScaledDrawing'
        );
        return false;
      }
      return true;
    });
    if (!canPaste) {
      return this.ruleResultFactory.failed(reason);
    }
    return this.ruleResultFactory.success();
  }
}
