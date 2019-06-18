import { Observable } from "rxjs";

export abstract class NavigationService 
{
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
}