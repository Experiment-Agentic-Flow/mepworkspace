import { Component, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit {
  isAssemblyValid = true;
  breadCrumbs: Breadcrumb[];

  constructor() { }

  ngOnInit() {
    this.breadCrumbs = this.setupBreadCrumb();
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }

  private setupBreadCrumb() {
    return [
      {
        name: "breadcrumbTest"
        //this.translocoService.translateObject('procurementProjects.projects'),
      },
      {
        name: "breadcrumbTest subfolder"//this.selectedProject.name,
      },
      {
        name: "123"//this.translocoService.translateObject('procurementProjects.bomList'),
      }
    ];
  }
}
