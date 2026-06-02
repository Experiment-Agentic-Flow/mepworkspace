import { ChoiceSelected } from './choice-selected';
import { ChooseBoxData } from './choose-box-data';

export interface ChooseBoxSelection {
  (choice: ChoiceSelected, data: ChooseBoxData): void;
}
