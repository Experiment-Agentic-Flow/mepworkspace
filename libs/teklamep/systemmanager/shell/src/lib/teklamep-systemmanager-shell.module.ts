import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemManagerShellComponent } from './system-manager-shell/system-manager-shell.component';
import { UserDefinedSysPropsComponent } from './user-defined-sys-props/user-defined-sys-props.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';

@NgModule({
  imports: [CommonModule, TeklamepSharedButtonModule, TeklamepSharedSingleOptionListModule],
  declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],
  exports: [SystemManagerShellComponent]
})
export class TeklamepSystemmanagerShellModule {}
