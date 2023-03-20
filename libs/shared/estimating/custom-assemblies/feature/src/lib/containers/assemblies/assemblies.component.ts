import { Component } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
})
export class AssembliesComponent {
  assembliesDragAndDropGroup = 'AssembliesDragAndDropGroup';
  config: SplitterConfig;
  
  private selectedIndustries: DiscriminatorIndustry[] = [];
  private rootFolders: AssemblyFolder[] = [];

  constructor(private stateService: StateService, private assembliesFacade: AssembliesFacade) {
    this.stateService.applicationSettings$.pipe(take(1)).subscribe((settings) => {
      this.selectedIndustries = settings.selectedIndustries;
    });

    this.assembliesFacade.rootFolders$.pipe(take(1)).subscribe((rootFolders) => {
      this.rootFolders = rootFolders;
    });

    this.assembliesFacade.splitterConfigurationForAssemblies.pipe(take(1)).subscribe((config) => {
      this.config = cloneDeep(config);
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
    this.assembliesFacade.setRootFolderId(industryFolderId);
  }

  onDragEnd(e: { gutterNum: number; sizes: Array<number> }) {
    this.config.columns[0].size = e.sizes[0];
    this.config.columns[1].size = e.sizes[1];
    //console.log(e.gutterNum + ' ' + e.sizes);
    this.assembliesFacade.saveSplitterConfiguration(this.config);
  }
}
