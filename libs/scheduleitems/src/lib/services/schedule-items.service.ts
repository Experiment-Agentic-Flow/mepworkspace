import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";

@Injectable()
export class ScheduleItemsService {

  constructor(private scheduleItemsConfig: any, private httpClient: HttpClient) { }

  
}