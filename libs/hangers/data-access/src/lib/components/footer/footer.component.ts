/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { DotNetRequestMessageService } from 'web-browser-bridge';
import { HangersState } from '../../+state/hangers.reducer';
import { getValidSelection } from '../../+state/hangers.selectors';
import * as HangersInitializeActions from '../../+state/hangers-initialize.actions';
import * as HangersPrepareActions from '../../+state/hangers-prepare.actions';


@Component({
  selector: 'mep-hangers-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  placeButtonEnableState: boolean;
  placeButtonTextName: string;
  cancelButtonEnableState: boolean;
  cancelButtonTextName: string;

  constructor(protected store: Store<HangersState>, 
    private messageHandler: DotNetRequestMessageService,) {}

  ngOnInit() {
    this.placeButtonTextName = 'Place';
    this.cancelButtonTextName = 'Cancel';
    this.cancelButtonEnableState = true;
    
    this.store.select(getValidSelection).subscribe((value: boolean) => {
      this.placeButtonEnableState = value;
    });

    this.store.select(getValidSelection).subscribe((value: boolean) => {
      this.placeButtonEnableState = value;
    });
  }

  sendPlaceRequest() {
    const requestResponse = this.messageHandler.sendRequest('OnPlaceCommand');
   
    if (requestResponse === null) {
      console.log("Distribute hangers has failed");
      return;
    }

    alert("Retrive session Id and access token");

    this.store.dispatch(HangersInitializeActions.InitPlaceDistributionSuccess({
      accessToken: requestResponse.result.item1,
      sessionId: requestResponse.result.item2
    }));
    alert("Checking the upload status");
    this.store.dispatch(HangersPrepareActions.PollUploadModelStatus());
  }

  sendCancelRequest() {
    const requestResponse = this.messageHandler.sendRequest('OnCancelCommand');
    if (requestResponse === null) {
      console.log("Window cancellation failed");
      return;
    }
  }
}
