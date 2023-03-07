import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

@Component({
  selector: 'mep-assemblies-industry-toolbar',
  templateUrl: './assemblies-industry-toolbar.component.html',
  styleUrls: ['./assemblies-industry-toolbar.component.scss'],
})
export class AssembliesIndustryToolbarComponent implements OnInit {
  @Input() industries;

  @Output() industryTabClicked: EventEmitter<DiscriminatorIndustry> = new EventEmitter<DiscriminatorIndustry>();

  activeAssembliesIndustryTab: DiscriminatorIndustry;

  constructor() {}

  ngOnInit() {
    if (this.industries.includes(DiscriminatorIndustry.Electrical)) {
      this.onToolbarItemClick(DiscriminatorIndustry.Electrical);
    }
  }

  onToolbarItemClick(toolbarSelection: DiscriminatorIndustry) {
    switch (toolbarSelection) {
      case DiscriminatorIndustry.Electrical:
        this.activeAssembliesIndustryTab = DiscriminatorIndustry.Electrical;
        break;
      case DiscriminatorIndustry.Mechanical:
        this.activeAssembliesIndustryTab = DiscriminatorIndustry.Mechanical;
        break;
      case DiscriminatorIndustry.HVAC:
        this.activeAssembliesIndustryTab = DiscriminatorIndustry.HVAC;
        console.error('HVAC tab NOT SUPPORTED yet!');
        break;
    }

    this.industryTabClicked.emit(this.activeAssembliesIndustryTab);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }

  getImageSource(industry: string) {
    return '/assets/shared/images/' + industry.toLowerCase() + '.svg';
  }
}
