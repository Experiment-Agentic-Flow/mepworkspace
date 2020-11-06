import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  selectedSystem(){
    console.log('Selected System(s) of selected elements');
  }

  selectedElements(){
    console.log('Selected Elements');
  }

  selectedView(){
    console.log('Selected View');
  }

  selectedModel(){
    console.log('Selected Model');
  }

}
