import { Observable } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export class PicklistNavigationService 
{
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
}