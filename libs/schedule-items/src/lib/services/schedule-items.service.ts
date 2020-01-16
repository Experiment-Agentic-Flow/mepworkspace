import { Injectable, Inject } from "@angular/core";
import { Observable, of } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem, ScheduleItemType } from "../models/schedule-item.model";
import { ScheduleItemsConfig } from "../config/schedule-items.config";
import { catchError } from "rxjs/operators";

@Injectable()
export class ScheduleItemsService {
  constructor(@Inject(ScheduleItemsConfig) private config: ScheduleItemsConfig, private httpClient: HttpClient) { }

  loadScheduleItems(estimateId: string): Observable<ScheduleItem[]> {
    const url = this.config.scheduleItemV2_URI + '/listscheduleitems?estimateId=' + estimateId;
    return this.httpClient.get<ScheduleItem[]>(url).pipe(
      catchError(_ => of([]))
    );
  }

  loadScheduleItemTypes(estimateId: string): Observable<ScheduleItemType[]> {
    const url = this.config.scheduleItemV2_URI + '/listscheduleitemtypes?estimateId=' + estimateId;
    return this.httpClient.get<ScheduleItemType[]>(url).pipe(
      catchError(_ => of(<any>[{ id: '1', name: 'Equipment' }]))
    );
  }

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    return this.httpClient.post<ScheduleItem>(this.config.scheduleItemV2_URI + '/addscheduleitem', scheduleItem);
  }

  saveScheduleItemType(scheduleItemType: ScheduleItemType): Observable<ScheduleItemType> {
    return this.httpClient.post<ScheduleItemType>(this.config.scheduleItemV2_URI + '/addscheduleitemtype', scheduleItemType);
  }
}