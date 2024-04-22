import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { GetFilteredRequest, GetFilteredResponse, ProtectivedeviceFacade } from '../../../../../data-access/src/';
import { Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';

@Component({
  selector: 'hcworkspace-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    MatToolbarModule,
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
})
export class ProtectivedeviceSelectorComponent implements OnInit {
  getFilteredResponse: Observable<GetFilteredResponse | undefined>;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade) {
    this.getFilteredResponse = protectivedeviceFacade.getFilteredResponse$;
  }

  ngOnInit(): void {
    let getFilteredRequest = {} as GetFilteredRequest;
    getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 10
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }
}
