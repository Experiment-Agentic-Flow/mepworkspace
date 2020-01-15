import { Injectable, Inject } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem } from "../models/schedule-item.model";
import { ScheduleItemsConfig } from "../config/schedule-items.config";

@Injectable()
export class ScheduleItemsService {
  constructor(@Inject(ScheduleItemsConfig) private config: ScheduleItemsConfig, private httpClient: HttpClient) { }

  loadScheduleItems(estimateId: string, discriminator: string): Observable<ScheduleItem[]> {
    const url = this.config.scheduleItemV2_URI + '/listscheduleitems?estimateId=' + estimateId + '&discriminator=' + discriminator + '&origin=ScheduleItems';
    return this.httpClient.get<ScheduleItem[]>(url);
  }

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    return this.httpClient.post<ScheduleItem>(this.config.scheduleItemV2_URI + '/addscheduleitem', scheduleItem);
  }
}