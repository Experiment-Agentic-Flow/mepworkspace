import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultDeleteToolbarItem,
  defaultDropDownButtonItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsFacade } from  '@hcworkspace/hcui/projects/data-access';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {

  alive = true;
  hasProjects = true;
  gridOptions: MEPGridOptions;
  isCreateProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewEstimatesFeatureEnabled = false;

  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade) {
    this.configureGridOptions();
    this.loadTestData();

    this.isDataLoaded = true;

    // this.stateService.featureNewEstimates$.pipe(takeWhile(() => this.alive)).subscribe((flagSet) => {
    //   this.isNewEstimatesFeatureEnabled = flagSet;
    // });

    this.loadProjects();
   }

   //Can be removed when real data is implemented
   loadTestData() {
    this.gridOptions.dataSource = [
      {
        name: "Westminster Building",
        startDate: new Date(2021,6,4),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,20),
        createdOn: new Date(2021,6,20),
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 1",
        startDate: new Date(2021,4,3),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21),
        createdOn: new Date(2021,6,21),
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 2",
        startDate: new Date(2020,11,4),
        endDate: new Date(2021,3,31),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,22),
        createdOn: new Date(2021,6,22),
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 3",
        startDate: new Date(2021,2,28),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,23),
        createdOn: new Date(2021,6,23),
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 4",
        startDate: new Date(2021,5,19),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,24),
        createdOn: new Date(2021,6,24),
        modifiedBy: "Ken Adams"
      }
    ]


   }

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.subscribe((projects) => {
      this.gridOptions.dataSource = projects;
    })
  }

  ngOnDestroy() {
    this.alive = false;
  }

  private configureGridOptions() {
    this.gridOptions = this.projectsGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.width = '100%',
    this.gridOptions.columnResizingMode = 'nextColumn',
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultEditToolbarItem,
      },
     {
        ...defaultDropDownButtonItem,
        text: this.getCreateText(),
        id: "createDropDownButton",
        items: [
          {
            id: "projectMenuItem",
            text: this.getProjectText(),
            itemClicked: (e) => {
              this.isCreateProjectPopUpVisible = true;
            }
          },
          {
            id: "estimateMenuItem",
            text: this.getEstimateText(),
            itemClicked: (e) => {
             //e = {id: "estimate", text: "estimate"}
             throw new Error('Method not implemented.');
            }
          }

        ]
      }


    ];
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.create');
  }

  getProjectText(): string {
    return this.translocoService.translate('projects.project');
  }

  getEstimateText(): string {
    return this.translocoService.translate('projects.estimate');
  }

  onCloseCreateProjectPopup() {
    this.isCreateProjectPopUpVisible = false;
  }

  loadProjects() {
    this.projectsFacade.loadCustomerProjects();
  }

}
