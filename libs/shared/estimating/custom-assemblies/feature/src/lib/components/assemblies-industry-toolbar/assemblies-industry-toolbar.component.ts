import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

@Component({
  selector: 'mep-assemblies-industry-toolbar',
  templateUrl: './assemblies-industry-toolbar.component.html',
  styleUrls: ['./assemblies-industry-toolbar.component.scss'],
})
export class AssembliesIndustryToolbarComponent implements OnInit {
  @Input() showElectricalAssemblies;

  @Output() industryTabClicked: EventEmitter<DiscriminatorIndustry> = new EventEmitter<DiscriminatorIndustry>();

  activeAssemblyTab: DiscriminatorIndustry;

  constructor() {}

  ngOnInit() {
    if (this.showElectricalAssemblies) {
      this.onToolbarItemClick(DiscriminatorIndustry.Electrical);
    }
  }

  onToolbarItemClick(toolbarSelection: DiscriminatorIndustry) {
    switch (toolbarSelection) {
      case DiscriminatorIndustry.Electrical:
        this.activeAssemblyTab = DiscriminatorIndustry.Electrical;
        break;
      case DiscriminatorIndustry.Mechanical:
        this.activeAssemblyTab = DiscriminatorIndustry.Mechanical;
        console.error('Mechanical tab NOT SUPPORTED yet!');
        break;
      case DiscriminatorIndustry.HVAC:
        this.activeAssemblyTab = DiscriminatorIndustry.HVAC;
        console.error('HVAC tab NOT SUPPORTED yet!');
        break;
    }

    this.industryTabClicked.emit(this.activeAssemblyTab);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }
}
