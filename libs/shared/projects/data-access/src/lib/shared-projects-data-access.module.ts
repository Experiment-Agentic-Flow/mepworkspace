import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProjectsFacade } from '../../src/lib/+state/projects.facade';

@NgModule({
  imports: [CommonModule],
  providers: [ProjectsFacade],
})
export class SharedProjectsDataAccessModule {}
