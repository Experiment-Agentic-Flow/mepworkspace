import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade, AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';

  selectedIndustries: DiscriminatorIndustry[] = [];
  private rootFolders: AssemblyFolder[] = [];

  constructor(private assembliesFacade: AssembliesFacade, private assembliesHelper: AssembliesHelper) {
    this.selectedIndustries = this.assembliesHelper.availableIndustries;

    this.assembliesFacade.rootFolders$.pipe(take(1)).subscribe((rootFolders) => {
      this.rootFolders = rootFolders;
    });
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }

  onIndustryChanged(selectedIndustry: DiscriminatorIndustry) {
    const industryFolderId = this.rootFolders.find(
      (folder) => folder.folderName.toLowerCase() === selectedIndustry.toLowerCase()
    ).id;
    this.assembliesFacade.setRootFolderId(industryFolderId);
  }
}
