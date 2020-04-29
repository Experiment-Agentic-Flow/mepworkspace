import { Injectable, Inject } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem } from "../models/schedule-item.model";
import { ScheduleItemsConfig } from "../config/schedule-items.config";
import { ScheduleItemType } from "../models/schedule-item-type.model";
import { PickListViewModel } from "../models/picklist.model";
import { tap, mapTo } from "rxjs/operators";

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

  loadUnassignedScheduleItems(estimateId: string): Observable<PickListViewModel[]> {
    const url = `${this.config.scheduleItemsURI}/listscheduletakeofflists/${estimateId}`;
    return this.httpClient.get<PickListViewModel[]>(url);
  }

  addScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    return this.httpClient.post<ScheduleItem>(this.config.scheduleItemsURI + '/addscheduleitem', scheduleItem);
  }

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<boolean> {
    return this.httpClient.put<boolean>(this.config.scheduleItemsURI + '/editscheduleitem', scheduleItem);
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType): Observable<ScheduleItemType> {
    return this.httpClient.post<ScheduleItemType>(this.config.scheduleItemsURI + '/addscheduleitemtype', scheduleItemType);
  }

  deleteScheduleItem(scheduleItemId: string, picklistId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.scheduleItemsURI + '/deletescheduleitem/' + scheduleItemId +'/'+picklistId);
  }
}
