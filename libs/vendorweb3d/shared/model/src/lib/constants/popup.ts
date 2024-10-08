import { PopupConfig } from '../interfaces/popup/popup.interface';

export const POPUP_DEFAULT_CONFIG: PopupConfig = {
  class: 'product-popup',
  width: '600px',
  height: '100vh',
  popupPosition: {
    my: 'right bottom',
    at: 'right bottom',
    offset: '0 65',
  },
  titleClass: '',
  contentClass: '',
};
