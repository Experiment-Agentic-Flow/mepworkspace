import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-wbssettings',
  templateUrl: './wbssettings.component.html',
  styleUrls: ['./wbssettings.component.scss']
})
export class WbsSettingsComponent implements OnInit {

  isSidePanel: boolean = false;

  constructor() { }

  ngOnInit() {
  }

}
