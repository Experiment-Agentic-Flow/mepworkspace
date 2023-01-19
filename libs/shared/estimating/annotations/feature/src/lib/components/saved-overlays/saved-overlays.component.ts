import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-saved-overlays',
  templateUrl: './saved-overlays.component.html',
  styleUrls: ['./saved-overlays.component.scss'],
})
export class SavedOverlaysComponent implements OnInit {
  @Input() savedOverlays: []
  
  constructor() {
  }

  ngOnInit() {
    
  }

  useAsBackgroundClicked(e){

  }

  
}
