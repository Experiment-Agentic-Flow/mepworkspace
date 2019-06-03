import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-breakremove',
  templateUrl: './breakremove.component.html',
  styleUrls: ['./breakremove.component.scss']
})
export class BreakremoveComponent implements OnInit {
  @Input() showSystem: boolean;
  @Output() cancelRemove: EventEmitter<any> = new EventEmitter();
  @Output() removeBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText = 'Remove Breakdown'
  constructor(private closeoutFacade: CloseoutFacade) { }

  ngOnInit() {
    //this.buttonText = this.showSystem ? 'Remove System Breakdown' : 'Remove Drawing Breakdown';
  }
  onCancel(e) {
    this.cancelRemove.emit();
  }

  onRemoveBreakdown(e) {
    this.closeoutFacade.BreakdownDefineDDLShow(false);
    this.removeBreakdownType.emit(this.showSystem);
  }
}
