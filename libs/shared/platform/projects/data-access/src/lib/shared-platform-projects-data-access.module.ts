import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProjectsFacade } from './+state/projects.facade';

@NgModule({
  imports: [CommonModule],
  providers: [ProjectsFacade],
})
export class SharedPlatformProjectsDataAccessModule {}
