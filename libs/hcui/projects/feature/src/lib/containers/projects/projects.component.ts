import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultDropDownButtonItem,
  defaultEditToolbarItem,
  defaultPrimaryButtonToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {

  hasProjects = true;
  gridOptions: MEPGridOptions;
  isDataLoaded = false;

  constructor(private projectsGridConfig: ProjectsGridConfig) {
    this.configureGridOptions();
    this.loadTestData();


    this.isDataLoaded = true;

   }

   //Can be removed when real data is implemented
   loadTestData() {
    this.gridOptions.dataSource = [
      {
        name: "Westminster Building",
        startDate: new Date(2021,6,4),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21), 
        modifiedBy: "Ken Adams"        
      },
      {
        name: "Project 1",
        startDate: new Date(2021,4,3),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21), 
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 2",
        startDate: new Date(2020,11,4),
        endDate: new Date(2021,3,31),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21), 
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 3",
        startDate: new Date(2021,2,28),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21), 
        modifiedBy: "Ken Adams"
      },
      {
        name: "Project 4",
        startDate: new Date(2021,5,19),
        endDate: new Date(2021,7,4),
        lastVisited: new Date(2021,6,25),
        modifiedOn: new Date(2021,6,21), 
        modifiedBy: "Ken Adams"
      }
    ]


   }

  ngOnInit(): void {

  }

  private configureGridOptions() {
    this.gridOptions = this.projectsGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultEditToolbarItem,
      },
     {
        ...defaultDropDownButtonItem,
        text: "Create",
        items: [
          {
            id: "project",
            text: "Project",
            itemClicked: (e) => {
              //returns   {id: "project", text: "Project"}         
            }
          },
          {
            id: "estimate",
            text: "Estimate",
            itemClicked: (e) => {
             //returns   {id: "estimate", text: "estimate"}            
            }
          }

        ]
      }

     
    ];
  }

  onProjectSelected(e){

  }

}
