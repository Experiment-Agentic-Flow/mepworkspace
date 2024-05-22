export enum MODES {
  crosshair = 'crosshair',
  pan = 'pan',
  select = 'select',
}

export enum TOOLS {
  patternSearch = 'Pattern Search',
}

export enum CURSORS {
  default = 'default',
  pan = 'grab',
  panning = 'grabbing',
  hover = 'move',
  activeTool = 'crosshair',
}

export enum REVIEW_COLOR {
  fillGreen = '#17c91763',
  borderGreen = '#7ac67a',
  fillRed = '#c9171763', // TODO: confirm colors
  borderRed = '#c67a7a', // TODO: confirm colors
  fillYellow = '#c9c91863', // TODO: confirm colors
  borderYellow = '#c6c67b', // TODO: confirm colors
  fillGray = '#171c1e33',
}

/** @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button */
export enum MOUSE_EVENT_BUTTON {
  /** Main button pressed, usually the left button or the un-initialized state */
  left = 0,
  /** Auxiliary button pressed, usually the wheel button or the middle button (if present) */
  middle = 1,
  /** Secondary button pressed, usually the right button */
  right = 2,
  /** Fourth button, typically the Browser Back button */
  fourth = 3,
  /** Fifth button, typically the Browser Forward button */
  fifth = 4,
}

/** @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/buttons */
export enum MOUSE_EVENT_BUTTONS {
  /** No button or un-initialized */
  noButtonPressed = 0,
  /** Primary button, usually the left button */
  left = 1,
  /**  Secondary button, usually the right button */
  right = 2,
  /** Primary and secondary button pressed simultaneously */
  leftAndRight = 3,
  /** Auxiliary button, usually the mouse wheel button or middle button */
  mouseWheel = 4,
  /** 4th button, typically the Browser Back button */
  browserBack = 8,
  /** Fifth button, typically the Browser Forward button */
  browserForward = 16,
}

/** @see https://pretagteam.com/question/fabricjs-right-mouse-click */
export enum FABRIC_MOUSE_EVENT_BUTTONS {
  /** left button */
  left = 1,
  /** middle button */
  middle = 2,
  /** right button */
  right = 3,
}

export default class Constants {
  static KEY_CODES = {
    E: 69,
    I: 73,
    Enter: 13,
    Backspace: 8,
    Delete: 46,
    Escape: 27,
    spacebar: 32,
    C: 67,
    V: 86,
  };

  static EVENTS = {
    startRun: 'custom:startRun',
    endRun: 'custom:endRun',
    cancelRun: 'custom:cancelRun',
    undoInRun: 'custom:undoInRun',
    setElevation: 'custom:setElevation',
    calculateCalibration: 'custom:calculateCalibration',
    cleanupCalibration: 'custom:cleanupCalibration',
    newObjectAdded: 'custom:newObjectAdded',
    endCurrentPageRun: 'custom:endCurrentPageRun',
  };
}
