import { Component } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
})
export class ProjectDetailsComponent {
  project: ProcurementProject = {
    id: '1',
    projectName: 'Westminster Building',
    managerName: 'Tom Green',
    formattedAddress: '123 A St. Beverly Hills, CA 90210',
    createdAt: new Date('01 July 2001').toDateString(),
    startDate: new Date('17 July 2001').toDateString(),
  };
}
