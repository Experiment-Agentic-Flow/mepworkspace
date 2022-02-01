/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { DotNetRequestMessageService } from 'web-browser-bridge';
import { HangersState } from '../../+state/hangers.reducer';
import {
  getDistributionPreferences,
  getSpinnerLabel,
  getSpinnerVisible,
  getValidSelection,
  getWarningVisible,
} from '../../+state/hangers.selectors';
import * as HangersInitializeActions from '../../+state/hangers-initialize.actions';
import * as HangersPrepareActions from '../../+state/hangers-prepare.actions';
import * as HangersStatusActions from '../../+state/hangers-status.actions';
import { DistributionPreferences } from '../../models/distribution-preferences.model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-hangers-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent implements OnInit {
  placeButtonEnableState: boolean;
  placeButtonTextName: string;
  cancelButtonEnableState: boolean;
  cancelButtonTextName: string;
  userPreferences: DistributionPreferences;
  spinnerLabel: string;
  spinnerVisible: boolean;
  warningVisible: boolean;

  constructor(protected store: Store<HangersState>, private messageHandler: DotNetRequestMessageService,
    private translocoService: TranslocoService) {}

  ngOnInit() {
    // this.placeButtonTextName = this.translocoService.translate("Place");
    this.translocoService.selectTranslate("Place").subscribe(value => this.placeButtonTextName = value);
    // this.cancelButtonTextName = this.translocoService.translate("Cancel");
    this.translocoService.selectTranslate("Cancel").subscribe(value => this.cancelButtonTextName = value);
    this.cancelButtonEnableState = true;

    this.store.select(getValidSelection).subscribe((value: boolean) => {
      this.placeButtonEnableState = value;
    });

    this.store.select(getSpinnerLabel).subscribe((value: string) => {
      this.spinnerLabel = value;
    });
    this.store.select(getSpinnerVisible).subscribe((value: boolean) => {
      this.spinnerVisible = value === undefined ? false : value;
    });

    this.store.select(getWarningVisible).subscribe((value: boolean) => {
      this.warningVisible = value === undefined ? false : value;
    });

    this.store.select(getDistributionPreferences).subscribe((value: DistributionPreferences) => {
      this.userPreferences = value;
    });

  }

  sendPlaceRequest() {
    this.store.dispatch(HangersInitializeActions.InitDistribution({
      spinnerLabel: 'Processing distribution',
      spinnerVisible: true,
    }));

    // Temporary solution for showing the spinner during the conversion step is to 
    // force the place request to be sent 50ms after the state is changed with spinnerVisible
    // set to true. Without this timeout there will be no time for the UI to update before Revit is called
    // Should be changed to a better solution when refactoring.
    setTimeout(
      () =>
        {
          const requestResponse = this.messageHandler.sendRequest('OnPlaceCommand', [
            this.userPreferences.equalDistances,
            this.userPreferences.distanceFromFitting,
            this.userPreferences.tableId,
          ]);

          if (requestResponse === null) {
            console.log('Distribute hangers has failed');
            return;
          }
      
          this.store.dispatch(
            HangersInitializeActions.InitPlaceDistributionSuccess({
              accessToken: requestResponse.result.item1,
              sessionId: requestResponse.result.item2
            })
          );

          this.store.dispatch(HangersPrepareActions.PollUploadModelStatus());
      
          this.store.dispatch(HangersStatusActions.PollDistributionStatus());
        },
      50
    );
  }

  sendCancelRequest() {
    const requestResponse = this.messageHandler.sendRequest('OnCancelCommand');
    if (requestResponse === null) {
      console.log('Window cancellation failed');
      return;
    }
  }
}
