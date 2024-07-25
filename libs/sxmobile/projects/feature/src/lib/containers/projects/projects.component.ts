import { Component } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from "@angular/router";

@Component({
  selector: 'mep-projects',
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
})
export class ProjectsComponent {
  mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  constructor(private router: Router) {
  }

  ngOnInit() {
  }

  onProjectClick(project: ProcurementProject) {
    this.router.navigate([`/projects/${project.id}`]);
  }
}
