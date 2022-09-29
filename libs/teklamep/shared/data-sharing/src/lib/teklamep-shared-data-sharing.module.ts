/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataSharingComponent } from './components/data-sharing/data-sharing.component';
import { DataSharingService } from './services/data-sharing-service';
import { InsightsReconsiderComponent } from './components/insights-reconsider/insights-reconsider.component';

@NgModule({
  imports: [CommonModule, FormsModule],
  declarations: [DataSharingComponent, InsightsReconsiderComponent],
  providers: [DataSharingService],
  exports: [InsightsReconsiderComponent],
})
export class TeklamepSharedDataSharingModule {}
