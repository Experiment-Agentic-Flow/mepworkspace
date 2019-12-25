import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-breakswitch',
  templateUrl: './breakswitch.component.html',
  styleUrls: ['./breakswitch.component.scss']
})
export class BreakswitchComponent implements OnInit {
  @Input() showSystem: boolean;
  @Output() cancelSwitch: EventEmitter<any> = new EventEmitter();
  @Output() switchBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText: string;
  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }

  ngOnInit() {
    const spyShowSytem = this.showSystem;
    this.buttonText = this.translocoService.translate('breakdownFactoring.switchBreakdownBtn');
  }
  onCancel(e){
    this.cancelSwitch.emit();
  }

  onSwitchBreakdown(e){
    //this.closeoutFacade.BreakdownDefineDDLShow(false);
    this.switchBreakdownType.emit(this.showSystem);
  }
}
