/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { EntityDetailsComponent } from './entity-details/entity-details.component';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { PropertyPathPipe } from './entity-details/property-path.pipe';

@NgModule({
  imports: [CommonModule, TranslocoModule, TeklamepSharedDevextremeImportsModule],
  declarations: [EntityDetailsComponent, PropertyPathPipe],
  exports: [EntityDetailsComponent],
})
export class TeklamepSharedEntityDetailsModule {}
