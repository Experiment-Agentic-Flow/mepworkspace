import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';

  private selectedIndustries: DiscriminatorIndustry[] = [];
  private rootFolders: AssemblyFolder[] = [];

  constructor(private stateService: StateService, private assambliesFacade: AssembliesFacade) {
    this.stateService.applicationSettings$.pipe(take(1)).subscribe((settings) => {
      this.selectedIndustries = settings.selectedIndustries;
    });

    this.assambliesFacade.rootFolders$.pipe(take(1)).subscribe((rootFolders) => {
      this.rootFolders = rootFolders;
    });
  }

  shouldShowTab(industry: DiscriminatorIndustry) {
    return this.selectedIndustries.includes(industry);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }

  onIndustryChanged(selectedIndustry: DiscriminatorIndustry) {
    const industryFolderId = this.rootFolders.find(
      (folder) => folder.folderName.toLowerCase() === selectedIndustry.toLowerCase()
    ).id;
    this.assambliesFacade.setRootFolderId(industryFolderId);
  }
}
