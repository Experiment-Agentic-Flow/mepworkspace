import { Component, OnInit, Input, Output, EventEmitter, OnChanges, ChangeDetectionStrategy } from '@angular/core';
import { BreakdownType, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-breakremove',
  templateUrl: './breakremove.component.html',
  styleUrls: ['./breakremove.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BreakremoveComponent implements OnInit, OnChanges {
  @Input() selectedBreakdownType: BreakdownType;
  @Output() cancelRemove: EventEmitter<any> = new EventEmitter();
  @Output() removeBreakdownType: EventEmitter<boolean> = new EventEmitter();
  buttonText: string;
  translatedContent: string;

  constructor(
    private closeoutFacade: CloseoutFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.buttonText = this.translocoService.translate('breakdownFactoring.removeBreakdown');
    this.setContent();
  }

  ngOnChanges() {
    this.setContent();
  }

  onCancel(e) {
    this.cancelRemove.emit();
  }

  onRemoveBreakdown() {
    this.closeoutFacade.BreakdownDefineDDLShow(false);
    this.removeBreakdownType.emit();
  }

  private setContent() {
    const selectedBreakdownTypeAsString = this.selectedBreakdownType?.toString();
    if (this.selectedBreakdownType === BreakdownType.System || selectedBreakdownTypeAsString === '0') {
      this.translatedContent = this.translocoService.translate('breakdownFactoring.removingYourSystem');
    } else if (this.selectedBreakdownType === BreakdownType.Drawing || selectedBreakdownTypeAsString === '1') {
      this.translatedContent = this.translocoService.translate('breakdownFactoring.removingYourDrawing');
    } else if (this.selectedBreakdownType === BreakdownType.WorkBreakdown || selectedBreakdownTypeAsString === '2') {
      this.translatedContent = this.translocoService.translate('breakdownFactoring.removingYourWbs');
    }
  }
}
