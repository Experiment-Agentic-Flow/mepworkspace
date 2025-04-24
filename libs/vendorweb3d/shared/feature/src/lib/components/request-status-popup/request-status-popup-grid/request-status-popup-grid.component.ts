import { Component } from '@angular/core';

@Component({
  selector: 'mep-request-status-popup-grid',
  templateUrl: './request-status-popup-grid.component.html',
  styleUrl: './request-status-popup-grid.component.scss',
  standalone: false,
})
export class RequestStatusPopupGridComponent {
  dataSource: any = [
    {
      id: 1,
      status: 'Under Review',
      requestDate: new Date,
      manufacturer: 'ABB',
      requestor: 'johnDoe.mail.com',
      issueType: 'other',
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 2,
      status: 'Submitted',
      requestDate: '',
      manufacturer: 'ABB',
      requestor: 'johnDoe.mail.com',
      issueType: 'other',
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 3,
      status: 'Denied',
      requestDate: '',
      manufacturer: 'ABB',
      requestor: 'johnDoe.mail.com',
      issueType: 'other',
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 4,
      status: 'Completed',
      requestDate: '',
      manufacturer: 'ABB',
      requestor: 'johnDoe.mail.com',
      issueType: 'other',
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
  ];
}
