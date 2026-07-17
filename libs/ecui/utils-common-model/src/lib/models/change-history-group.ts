import { ChangeHistoryRow } from './change-history-row';

export class ChangeHistoryGroup {
  displayName: string;
  filters: { id: string; name: string }[] = [];
  ascending: boolean = true;
  selectedFilter: string;
  changeHistoryRows: ChangeHistoryRow[] = [];
  visible: boolean = true;
  canFilterByItem: boolean = false;

  constructor(
    public id: string,
    public objectTypeId: string
  ) {}
}
