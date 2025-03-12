import { CustomToastTypesEnum } from '../enums/custom-toast-types.enum';
import { PositionConfig } from 'devextreme/animation/position';

export interface CustomToastConfig {
  message: string;
  customType:
    | CustomToastTypesEnum.CustomError
    | CustomToastTypesEnum.CustomSuccess
    | CustomToastTypesEnum.CustomWarning;
  duration?: number;
  width?: number;
  height?: number;
  closeOnClick?: boolean;
  hideOnOutsideClick?: boolean;
  actionButton?: {
    text: string;
    callback: () => void;
  };
  showCloseButton?: boolean;
  closeActionCallback?: () => void;
  position?: PositionConfig;
}
