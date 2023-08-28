import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-industry-toolbar',
  templateUrl: './industry-toolbar.component.html',
  styleUrls: ['./industry-toolbar.component.scss'],
})
export class IndustryToolbarComponent implements OnInit, OnDestroy {
  @Input() industries;
  @Input() selectedIndustry;

  @Output() industryTabClicked: EventEmitter<DiscriminatorIndustry> = new EventEmitter<DiscriminatorIndustry>();

  activeIndustryTab: DiscriminatorIndustry;
  private unsubscribe$ = new Subject<void>();

  constructor() {}

  ngOnInit() {
    if (this.selectedIndustry) {
      this.activeIndustryTab = this.selectedIndustry as DiscriminatorIndustry;
    } else {
      const firstPreferredIndustry = this.industries[0];
      this.onToolbarItemClick(firstPreferredIndustry);
    }
  }

  onToolbarItemClick(toolbarSelection: DiscriminatorIndustry) {
    if (this.activeIndustryTab === toolbarSelection) {
      return;
    }
    this.activeIndustryTab = toolbarSelection;
    this.industryTabClicked.emit(this.activeIndustryTab);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }

  getImageSource(industry: string) {
    return '/assets/shared/images/' + industry.toLowerCase() + '.svg';
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
