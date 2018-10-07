
import { Component, OnInit } from '@angular/core';
import {  Tab, TabService } from'./../../services/tab.service';
@Component({
  selector: 'mep-settingtabs',
  templateUrl: './settingtabs.component.html',
  styleUrls: ['./settingtabs.component.scss']
})
export class SettingtabsComponent implements OnInit {
  //longtabs: Longtab[];
  tabContent: string;
  tabs: Tab[];

  constructor(private tabService: TabService) {
   // this.longtabs = tabService.getLongtabs();
    this.tabs = tabService.getTabs();
    
   }
   selectTab(e) {
    this.tabContent = this.tabs[e.itemIndex].template;
}
  ngOnInit() {
  }

  

}
