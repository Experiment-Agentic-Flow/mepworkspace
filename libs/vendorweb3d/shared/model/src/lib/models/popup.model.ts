import { PositionConfig } from 'devextreme/animation/position';

export interface PopupConfig {
  class: string;
  width: string;
  height: string;
  popupPosition: PositionConfig;
  titleClass: string;
  contentClass: string;
  enableBodyScroll?: boolean;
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
  screenType: string;
  visible: boolean;
}
