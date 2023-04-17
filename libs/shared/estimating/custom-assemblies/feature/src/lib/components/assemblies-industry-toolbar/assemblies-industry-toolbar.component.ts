import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Subject } from 'rxjs';
import { takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-assemblies-industry-toolbar',
  templateUrl: './assemblies-industry-toolbar.component.html',
  styleUrls: ['./assemblies-industry-toolbar.component.scss'],
})
export class AssembliesIndustryToolbarComponent implements OnInit, OnDestroy {
  @Input() industries;

  @Output() industryTabClicked: EventEmitter<DiscriminatorIndustry> = new EventEmitter<DiscriminatorIndustry>();

  activeAssembliesIndustryTab: DiscriminatorIndustry;
  private unsubscribe$ = new Subject<void>();
  private rootFolders: AssemblyFolder[];

  constructor(private assembliesFacade: AssembliesFacade) {}

  ngOnInit() {
    this.assembliesFacade.selectedRootFolderId$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.rootFolders$))
      .subscribe(([selectedRootFolderId, rootFolders]) => {
        this.rootFolders = rootFolders;
        this.selectIndustryTab(selectedRootFolderId, this.rootFolders);
      });
  }
  selectIndustryTab(selectedRootFolderId: string, rootFolders: AssemblyFolder[]) {
    if (selectedRootFolderId) {
      const folderName = rootFolders.find((item) => item.id === selectedRootFolderId).folderName;
      this.activeAssembliesIndustryTab = folderName as DiscriminatorIndustry;
    } else {
      const firstPreferredIndustry = this.industries[0];
      this.onToolbarItemClick(firstPreferredIndustry);
    }
  }

  onToolbarItemClick(toolbarSelection: DiscriminatorIndustry) {
    if (this.activeAssembliesIndustryTab === toolbarSelection) {
      return;
    }
    this.activeAssembliesIndustryTab = toolbarSelection;
    this.setRootFolderId(this.activeAssembliesIndustryTab);
  }

  get discriminatorIndustries() {
    return DiscriminatorIndustry;
  }

  getImageSource(industry: string) {
    return '/assets/shared/images/' + industry.toLowerCase() + '.svg';
  }

  private setRootFolderId(selectedIndustry: DiscriminatorIndustry) {
    const industryFolderId = this.rootFolders.find(
      (folder) => folder.folderName.toLowerCase() === selectedIndustry.toLowerCase()
    ).id;
    this.assembliesFacade.setRootFolderId(industryFolderId);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
