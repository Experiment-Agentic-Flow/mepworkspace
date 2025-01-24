import { PositionConfig } from 'devextreme/animation/position';

export interface PopupConfig {
  class: string;
  width: string;
  height: string;
  popupPosition: PositionConfig;
  titleClass: string;
  contentClass: string;
}

export interface PopupDescription {
  fileName: string;
  fileCount: number;
}

export interface PopupState {
  screenType: string;
  visible: boolean;
}
