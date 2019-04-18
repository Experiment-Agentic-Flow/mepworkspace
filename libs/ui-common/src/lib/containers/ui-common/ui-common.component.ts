import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-ui-common',
  templateUrl: './ui-common.component.html',
  styleUrls: ['./ui-common.component.scss']
})
export class UiCommonComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  btnEventHandler(event){
    console.log("Button clicked");
  }



}
