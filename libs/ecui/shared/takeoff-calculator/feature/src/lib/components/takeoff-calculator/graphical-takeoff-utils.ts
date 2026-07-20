import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsChange } from './annotations-change';

interface LinkUnlinkStateService {
  linkAnnotationGroup: (groupId: string, takeoffId: string) => void;
  unlinkTakeoffs: (unlinkTakeoffIds: UnlinkTakeoffId[]) => void;
}

// Need to find a better home for this
export class GraphicalTakeoffUtils {
  // figure out if one or more annotations were added or deleted and react appropriately
  public static annotationsChanged(stateService: LinkUnlinkStateService, changes: AnnotationsChange[]) {
    const unlinkTakeoffIds: UnlinkTakeoffId[] = [];
    const linkTakeoffIds: { annotation: string; takeoffId: string }[] = [];

    changes.forEach((change) => {
      if (change.annotationsBefore.length !== 0 || change.annotationsAfter.length !== 0) {
        // find annotations that are in the before list but not in the after list
        change.annotationsBefore.forEach((before) => {
          if (!change.annotationsAfter.includes(before)) {
            unlinkTakeoffIds.push({ takeoffId: change.takeoffId, measurementId: before });
          }
        });

        // find annotations that are in the after list but not in the before list
        change.annotationsAfter.forEach((after) => {
          if (!change.annotationsBefore.includes(after)) {
            linkTakeoffIds.push({ annotation: after, takeoffId: change.takeoffId });
          }
        });
      }
    });

    if (unlinkTakeoffIds.length) {
      stateService.unlinkTakeoffs(unlinkTakeoffIds);
    }

    linkTakeoffIds.forEach((linkTakeoffId) => {
      stateService.linkAnnotationGroup(linkTakeoffId.annotation, linkTakeoffId.takeoffId);
    });
  }
}
