import { Observable } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export abstract class ScheduleItemsNavigationService 
{
  menuEstimateSetupItems$: Observable<{ id: string, text: string, link: string, dataTest: string }[]>;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  hideSystems$: Observable<boolean>;
}