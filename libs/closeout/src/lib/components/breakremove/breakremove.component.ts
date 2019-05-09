import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-breakremove',
  templateUrl: './breakremove.component.html',
  styleUrls: ['./breakremove.component.scss']
})
export class BreakremoveComponent implements OnInit {
  @Input() showSystem: boolean;
  @Output() cancelSwitch: EventEmitter<any> = new EventEmitter();
  @Output() switchBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText = 'Remove Breakdown'
  constructor() { }

  ngOnInit() {
    //this.buttonText = this.showSystem ? 'Remove System Breakdown' : 'Remove Drawing Breakdown';
  }
  onCancel(e) {
    this.cancelSwitch.emit();
  }

  onSwitch(e) {
    this.switchBreakdownType.emit(this.showSystem);
  }
}
