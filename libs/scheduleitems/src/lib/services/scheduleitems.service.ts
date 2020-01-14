import { Injectable, Inject } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { ScheduleItem } from "../models/scheduleitem.model";
import { ScheduleItemConfig } from "../config/scheduleitem.config";

@Injectable()
export class ScheduleItemsService {
  constructor(@Inject(ScheduleItemConfig) private env: ScheduleItemConfig, private httpClient: HttpClient) { }

  saveScheduleItem(scheduleItem: ScheduleItem): Observable<ScheduleItem> {
    return this.httpClient.post<ScheduleItem>(this.env.scheduleItemV2_URI + '/scheduleitem/v2', scheduleItem);
  }
}