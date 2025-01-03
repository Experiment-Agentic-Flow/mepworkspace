import { Component } from '@angular/core';
import { ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplication } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-connect-applications',
  templateUrl: './connect-applications.component.html',
  styleUrl: './connect-applications.component.scss',
})
export class ConnectApplicationsComponent {
  connectApplications: ConnectApplication[] = [
    {
      id: 'Autodesk Revit 2024 Compatible',
      files: [
        {
          fileId: '1',
          fileName: 'Ferguson Connector App (V1.0.7.0).exe',
        },
        {
          fileId: '2',
          fileName: 'Ferguson Pipe Types (V2024.12.11.0).rvt',
        },
      ],
    },
    {
      id: 'Autodesk Fabrication 2024 Compatible',
      files: [
        {
          fileId: '3',
          fileName: 'Ferguson Connector Fabrication (V1.0.7.0).exe',
        },
      ],
    },
  ];

  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  isExpanded: boolean = false;

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
