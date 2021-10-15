import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-adder-elevation-pane',
  templateUrl: './adder-elevation-pane.component.html',
  styleUrls: ['./adder-elevation-pane.component.scss']
})
export class AdderElevationPaneComponent implements OnInit {

  @Input() paneOpen: boolean;
  
  constructor() { }

  ngOnInit(): void {
  }

  onSubmit(event){
    this.paneOpen = false;
  }

}
