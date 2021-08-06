import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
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

    this.isDataLoaded = true;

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
        ...defaultCreateToolbarItem,
        text: "Create"
      }

     
    ];
  }

}
