import { effect } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';

export class UncountUtils {
  static override = false;
  static toggle = false;

  static isUncountActive() {
    return UncountUtils.override ? !UncountUtils.toggle : UncountUtils.toggle;
  }
}
