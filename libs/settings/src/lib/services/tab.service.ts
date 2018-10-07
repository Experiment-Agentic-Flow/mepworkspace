import { Injectable } from '@angular/core';

 

//https://www.devexpress.com/Support/Center/Question/Details/T507513/dxtabpanel-how-to-display-different-components-on-tabs
const tabs = [{ "title": "Select Systems", "template":"templ1" }, { "title": "Select Materials", "template":"templ2" }];

export class Tab {
  title: string;
  template: string;
}
 
@Injectable({
  providedIn: 'root'
})
export class TabService {
 
getTabs(): Tab[] {
  return tabs;
}
  constructor() { }
}
