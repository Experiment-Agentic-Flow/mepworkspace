import { AddressComponent } from './../../../../../../../../shared/legacy/ui/src/lib/components/inputs/address/address.component';
import { Component, EventEmitter, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Component({
  selector: 'mep-sxui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;
  loadErpProjectsEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  private allowedPageSizes: number[] = [25, 50, 100];
  customGridOptions: MEPGridOptions;

  constructor(private projectsFacade: SxuiProjectsFacade, private router: Router) {}

  ngOnInit(): void {
    this.customGridOptions = {
      pager: this.getPagerConfig(),
      paging: this.getPagingConfig()
    } as MEPGridOptions;
  }

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    if (e.data.address?.text) {
      this.projectsFacade.loadAddress(e.data.address?.text);
    }
    this.router.navigateByUrl(`/projects/${e.data.id}`);
  };

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onOpenManageProjectPopup() {
    this.projectsFacade.bomSelected(undefined);
    this.loadErpProjectsEvent.emit();
  }

  onEditClick(event) {
    this.projectsFacade.getProject(event);
  }

  getPagingConfig() {
    return {
      enabled: true,
      pageIndex: 0,
      pageSize: this.allowedPageSizes[0]
    }
  }

  getPagerConfig() {
    return {
      visible: true,
      showPageSizeSelector: true,
      allowedPageSizes: this.allowedPageSizes,
    }
  }
}
