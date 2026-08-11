import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-industry-toolbar',
  templateUrl: './industry-toolbar.component.html',
  styleUrls: ['./industry-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IndustryToolbarComponent implements OnInit, OnDestroy {
  @Input() industries;
  @Input() selectedIndustry;

  @Output() industryTabClicked: EventEmitter<Industry> = new EventEmitter<Industry>();

  activeIndustryTab: Industry;
  private unsubscribe$ = new Subject<void>();

  constructor() {}

  ngOnInit() {
    if (this.selectedIndustry) {
      this.activeIndustryTab = this.selectedIndustry as Industry;
    }
  }

  onToolbarItemClick(toolbarSelection: Industry) {
    if (this.activeIndustryTab === toolbarSelection) {
      return;
    }
    this.activeIndustryTab = toolbarSelection;
    this.industryTabClicked.emit(this.activeIndustryTab);
  }

  get discriminatorIndustries() {
    return Industry;
  }

  getImageSource(industry: string) {
    return '/assets/shared/images/' + industry.toLowerCase() + '.svg';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
