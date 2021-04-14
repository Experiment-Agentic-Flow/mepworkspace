/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { EntityDetailsComponent } from './entity-details/entity-details.component';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';

@NgModule({
  imports: [CommonModule, TranslocoModule, TeklamepSharedDevextremeImportsModule],
  declarations: [EntityDetailsComponent],
  exports: [EntityDetailsComponent],
})
export class TeklamepSharedEntityDetailsModule {}
