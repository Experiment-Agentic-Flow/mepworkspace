import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'hcworkspace-graphical-panel-bottom',
  templateUrl: './graphical-panel-bottom.component.html',
  styleUrls: ['./graphical-panel-bottom.component.scss']
})
export class GraphicalPanelBottomComponent implements OnInit {

  constructor() { }

  @Input('isPanelOpen') public isPanelOpen: boolean = true;

  @Output() public close = new EventEmitter<boolean>();

  ngOnInit() {
  }

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

}
