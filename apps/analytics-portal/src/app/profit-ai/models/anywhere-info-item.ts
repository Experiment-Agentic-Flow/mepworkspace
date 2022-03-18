import { AnywhereInfoDatesAndDurationItem } from './anywhere-info-dates-and-duration-item';
import { AnywhereInfoGeneralItem } from './anywhere-info-general-item';

export class AnywhereInfoItem {
  public general = new AnywhereInfoGeneralItem();
  public datesAndDuration = new AnywhereInfoDatesAndDurationItem();
}
