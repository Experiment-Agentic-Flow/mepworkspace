import { PositionConfig } from 'devextreme/animation/position';

export interface PopupConfig {
  class: string;
  width: string;
  height: string;
  popupPosition: PositionConfig;
  titleClass: string;
  contentClass: string;
}

export interface ReplaceFilesPopupDescription {
  fileName: string;
  filesCount: number;
}

export interface ConfirmDownloadPopupDescription {
  fileType: string;
  filesCount: number;
  selectedFilesCount: number;
}

export interface PopupState {
  fileType: string;
  screenType: string;
  visible: boolean;
}
