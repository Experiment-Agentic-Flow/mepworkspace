import { ChooseBoxData } from './choose-box-data';

export interface ChooseBoxAccept {
  (data: ChooseBoxData): void;
}
