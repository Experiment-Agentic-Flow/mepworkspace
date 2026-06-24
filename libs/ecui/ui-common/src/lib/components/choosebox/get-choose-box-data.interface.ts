import { ChooseBoxData } from './choose-box-data';

export interface GetChooseBoxData {
  (item: object, fieldName: string, value: any): ChooseBoxData;
}
