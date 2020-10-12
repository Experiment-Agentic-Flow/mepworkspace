import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-breakremove',
  templateUrl: './breakremove.component.html',
  styleUrls: ['./breakremove.component.scss']
})
export class BreakremoveComponent implements OnInit {
  @Input() showSystem: boolean;
  @Output() cancelRemove: EventEmitter<any> = new EventEmitter();
  @Output() removeBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText: string;
  constructor(private closeoutFacade: CloseoutFacade, private translocoService: TranslocoService) { }

  ngOnInit() {
    //this.buttonText = this.showSystem ? 'Remove System Breakdown' : 'Remove Drawing Breakdown';
    this.buttonText = this.translocoService.translate('breakdownFactoring.removeBreakdown');
  }
  onCancel(e) {
    this.cancelRemove.emit();
  }

  onRemoveBreakdown(e) {
    this.closeoutFacade.BreakdownDefineDDLShow(false);
    this.removeBreakdownType.emit(this.showSystem);
  }
}
