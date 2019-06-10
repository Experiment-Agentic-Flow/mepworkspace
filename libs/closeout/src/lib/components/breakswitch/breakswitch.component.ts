import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-breakswitch',
  templateUrl: './breakswitch.component.html',
  styleUrls: ['./breakswitch.component.scss']
})
export class BreakswitchComponent implements OnInit {
  @Input() showSystem: boolean;
  @Output() cancelSwitch: EventEmitter<any> = new EventEmitter();
  @Output() switchBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText = 'Switch Breakdown'
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {

    const spyShowSytem = this.showSystem;
  }
  onCancel(e){
    this.cancelSwitch.emit();
  }

  onSwitchBreakdown(e){
    //this.closeoutFacade.BreakdownDefineDDLShow(false);
    this.switchBreakdownType.emit(this.showSystem);
  }
}
