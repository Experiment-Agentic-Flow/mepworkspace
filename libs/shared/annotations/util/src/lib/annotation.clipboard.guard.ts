import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { AnnotationsConstants } from './config/annotation-constants';
import { GuardResult, GuardResultFactory } from './guard-result';
import ObjectValidator from './object.validator';
import { ObjectUtils } from './utilities.object';

@Injectable({
  providedIn: 'root',
})
export class AnnotationClipboardGuard {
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
        let canCopy = objects.filter((a: any) => a.type === AnnotationsConstants.GROUP_TYPE.circle).length > 1;

        if (!canCopy) {
          // TODO add translation
          return this.guardResultFactory.failed('You should select minimum 2 points.');
        }

        let hasMultiLink = objects.some((a) => a.multiDrawingLink);

        if (hasMultiLink) {
          // TODO add translation
          return this.guardResultFactory.failed('You should not include in selection the multi-page run points.');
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
          AnnotationsConstants.GROUP_TYPE.connectedPolygon,
          AnnotationsConstants.GROUP_TYPE.circle,
          AnnotationsConstants.GROUP_TYPE.rectangle,
        ].includes(obj.groupType)
    );

    if (!canCopy) {
      // TODO add translation
      return this.guardResultFactory.failed('Copy is not supported for the selected annotation(s).');
    }
    return this.guardResultFactory.success();
  }

  againstInvalidScale(scale: any): GuardResult {
    if (!ObjectValidator.isValidScale(scale)) {
      // TODO add translation
      return this.guardResultFactory.failed('Cannot paste on a drawing with an invalid scale.');
    }
    return this.guardResultFactory.success();
  }

  scaleAllowsObjectsPasted(scale: any, objects: Array<any>): GuardResult {
    let reason: string;

    const canPaste = objects.every((obj) => {
      if (scale.scaleType === 'NoScale') {
        if (!obj.isIsometric) {
          // TODO add translation
          reason = 'Cannot paste this annotation on a drawing with an isometric scale / not to scale.';
          return false;
        }
      } else if (obj.isIsometric) {
        // TODO add translation
        reason = 'Cannot paste this annotation on a scaled drawing.';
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
