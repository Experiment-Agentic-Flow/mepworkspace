import { Injectable, Inject } from "@angular/core";
import { Observable, throwError} from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem } from "../models/schedule-item.model";
import { ScheduleItemsConfig } from "../config/schedule-items.config";
import { ScheduleItemType } from "../models/schedule-item-type.model";

@Injectable()
export class ScheduleItemsService {
  constructor(@Inject(ScheduleItemsConfig) private config: ScheduleItemsConfig, private httpClient: HttpClient) { }

  loadScheduleItems(estimateId: string): Observable<ScheduleItem[]> {
    const url = `${this.config.scheduleItemsURI}/listscheduleitems/${estimateId}`;
    return this.httpClient.get<ScheduleItem[]>(url);
  }

  loadScheduleItemTypes(estimateId: string): Observable<ScheduleItemType[]> {
    const url = `${this.config.scheduleItemsURI}/listscheduleitemtypes/${estimateId}`;
    return this.httpClient.get<ScheduleItemType[]>(url);
  }

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    return this.httpClient.post<ScheduleItem>(this.config.scheduleItemsURI + '/addscheduleitem', scheduleItem);
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType): Observable<ScheduleItemType> {
    return this.httpClient.post<ScheduleItemType>(this.config.scheduleItemsURI + '/addscheduleitemtype', scheduleItemType);
  }

  deleteScheduleItem(scheduleItem: ScheduleItem): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.scheduleItemsURI + '/deletescheduleitem/' + scheduleItem.id);
  }
}