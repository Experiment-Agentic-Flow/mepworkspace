/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './components/data-sharing/data-sharing.component';
import { DataSharingService } from './services/data-sharing-service';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ModalModule.forRoot()
  ],
  declarations: [
    DataSharingComponent
  ],
  providers: [ DataSharingService, BsModalService]
})
export class TeklamepSharedDataSharingModule {}
