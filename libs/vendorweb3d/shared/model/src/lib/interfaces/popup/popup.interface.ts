import { PositionConfig } from 'devextreme/animation/position';

export interface PopupActionsConfig {
  icon: string;
  text: string;
}

export interface PopupConfig {
  class: string;
  width: string;
  height: string;
  popupPosition: PositionConfig;
  titleClass: string;
  contentClass: string;
}
