import { Observable } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable()
export abstract class DrawingsNavigationService 
{
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  hideSystems$: Observable<boolean>;
}