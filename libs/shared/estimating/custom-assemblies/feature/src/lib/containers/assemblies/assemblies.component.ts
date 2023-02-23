import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  selectedIndustries: DiscriminatorIndustry[] = [];

  constructor(private stateService: StateService) {
    this.stateService.applicationSettings$.pipe(take(1)).subscribe((settings) => {
      this.selectedIndustries = settings.selectedIndustries;
    });
  }

  shouldShowTab(industry: DiscriminatorIndustry) {
    return this.selectedIndustries.includes(industry);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }
}
