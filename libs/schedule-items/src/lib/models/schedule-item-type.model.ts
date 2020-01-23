import { OptimisticUpdate, OptimisticUpdateStatus } from "../+state/schedule-items/schedule-items.reducer";

export class ScheduleItemType implements OptimisticUpdate {
  id: string;
  name: string;
  discriminator?: string;
  estimateId?: string;
  optimisticStatus?: OptimisticUpdateStatus;
}