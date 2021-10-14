import { MODES } from '../config/constants';

export interface CanvasMode {
  name: MODES;
}

export default class ActiveMode {
  static mode: CanvasMode = {
    name: MODES.select,
  };

  static setMode(mode: any) {}
}
