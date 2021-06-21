import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { AnnotationsConstants } from './../config/annotation-constants';
import { GuardResult, GuardResultFactory } from './../guard-result';
import ObjectValidator from './../object.validator';
import { ObjectUtils } from './../utilities.object';

@Injectable({
  providedIn: 'root',
})
export class ClipboardRulesService {
  constructor(private guardResultFactory: GuardResultFactory, private translocoService: TranslocoService) {}

  againstFalsy(any: any): GuardResult {
    if (!any) {
      return this.guardResultFactory.failed();
    }
    return this.guardResultFactory.success();
  }

  objectsAllowCopy(activeObject: any): GuardResult {
    const objects = ObjectUtils.getObjectsOfObject(activeObject);

    switch (objects[0].groupType) {
      case AnnotationsConstants.GROUP_TYPE.connectedLine:
      case AnnotationsConstants.GROUP_TYPE.highlighterLine: {
        const canCopy = objects.filter((a: any) => a.type === AnnotationsConstants.GROUP_TYPE.circle).length > 1;

        if (!canCopy) {
          return this.guardResultFactory.failed(
            this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.selectMinimumTwoPoints')
          );
        }

        const hasMultiLink = objects.some((a: { multiDrawingLink: any; }) => a.multiDrawingLink);

        if (hasMultiLink) {
          return this.guardResultFactory.failed(
            this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.notSelectMultiPagePoints')
          );
        }
        break;
      }
    }

    return this.guardResultFactory.success();
  }

  groupTypeAllowsCopy(objectGroup: any): GuardResult {
    const objects = ObjectUtils.getObjectsOfObject(objectGroup);

    //const canCopy = objects.every((obj: any) => obj.groupType && !['legend', 'linkedView'].includes(obj.groupType));
    const canCopy = objects.every(
      (obj: any) =>
        obj.groupType &&
        [
          AnnotationsConstants.GROUP_TYPE.polygonCircle,
          AnnotationsConstants.GROUP_TYPE.circle,
          AnnotationsConstants.GROUP_TYPE.rectangle,
        ].includes(obj.groupType)
    );

    if (!canCopy) {
      return this.guardResultFactory.failed(
        this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.copyNotSupportedForSelectedAnnotations')
      );
    }
    return this.guardResultFactory.success();
  }

  againstInvalidScale(scale: any): GuardResult {
    if (!ObjectValidator.isValidScale(scale)) {
      return this.guardResultFactory.failed(
        this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithInvalidScale')
      );
    }
    return this.guardResultFactory.success();
  }

  scaleAllowsObjectsPasted(scale: any, objects: Array<any>): GuardResult {
    let reason: string;

    const canPaste = objects.every((obj) => {
      if (scale.scaleType === 'NoScale') {
        if (!obj.isIsometric) {
          reason = this.translocoService.translate(
            'canvas.copy-paste.rulesWarningMessages.cannotPasteOnDrawingWithIsometricScale'
          );
          return false;
        }
      } else if (obj.isIsometric) {
        reason = this.translocoService.translate('canvas.copy-paste.rulesWarningMessages.cannotPasteIsometricAnnotationOnScaledDrawing');
        return false;
      }
      return true;
    });
    if (!canPaste) {
      return this.guardResultFactory.failed(reason);
    }
    return this.guardResultFactory.success();
  }
}
