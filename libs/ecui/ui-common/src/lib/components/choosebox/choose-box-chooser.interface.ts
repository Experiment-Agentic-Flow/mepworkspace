import { GetChooseBoxData } from './get-choose-box-data.interface';
import { ChooseBoxSelection } from './choose-box-selection.interface';
import { ChooseBoxAccept } from './choose-box-accept.interface';

export interface ChooseBoxChooser {
  getChooseBoxData: GetChooseBoxData;
  chooseBoxSelection: ChooseBoxSelection;
  chooseBoxAccept: ChooseBoxAccept;
}
