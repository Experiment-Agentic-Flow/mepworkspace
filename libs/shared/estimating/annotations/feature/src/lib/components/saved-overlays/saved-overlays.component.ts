import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnInit {
  savedOverlays = [
    {name: "Test 1", useAsBackground: false},
    {name: "Test 2", useAsBackground: true}

  ];
  
  constructor() {


  }

  ngOnInit() {
    
  }

  useAsBackgroundClicked(e){

  }

  
}
