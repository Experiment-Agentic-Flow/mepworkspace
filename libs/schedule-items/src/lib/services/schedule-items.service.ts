import { Injectable, Inject } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem } from "../models/schedule-item.model";
import { ScheduleItemsConfig } from "../config/schedule-items.config";
import { ScheduleItemType } from "../models/schedule-item-type.model";
import { PickListViewModel } from "../models/picklist.model";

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

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    const updatedScheduleItem = { ...scheduleItem };
    if (updatedScheduleItem.id.indexOf('cust_') === -1) {
      updatedScheduleItem.id = 'cust_' + scheduleItem.id;
    }
    return this.httpClient.put<ScheduleItem>(this.config.scheduleItemsURI + '/editscheduleitem', updatedScheduleItem);
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType): Observable<ScheduleItemType> {
    return this.httpClient.post<ScheduleItemType>(this.config.scheduleItemsURI + '/addscheduleitemtype', scheduleItemType);
  }

  deleteScheduleItem(scheduleItemId: string): Observable<boolean> {
    if (scheduleItemId.indexOf('cust_') === -1) {
      scheduleItemId = 'cust_' + scheduleItemId;
    }
    return this.httpClient.delete<boolean>(this.config.scheduleItemsURI + '/deletescheduleitem/' + scheduleItemId);
  }
}