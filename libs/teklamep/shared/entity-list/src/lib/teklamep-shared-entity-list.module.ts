/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EntityListComponent } from './entity-list/entity-list.component';
import { TeklamepSharedDevextremeImportsModule } from '@hcworkspace/teklamep/shared/devextreme-imports';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { TranslocoModule } from '@ngneat/transloco';
import { PropertyPathPipe } from './entity-list/property-path.pipe';

@NgModule({
  imports: [CommonModule, TranslocoModule, TeklamepSharedDevextremeImportsModule, TeklamepSharedLoadingScreenModule],
  declarations: [EntityListComponent, PropertyPathPipe],
  exports: [EntityListComponent],
})
export class TeklamepSharedEntityListModule {}
