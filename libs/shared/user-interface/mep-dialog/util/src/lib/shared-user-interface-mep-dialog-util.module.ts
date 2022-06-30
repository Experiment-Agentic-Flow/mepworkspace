import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { DialogModule } from '@ngneat/dialog';
import { MepDialogService } from './services/mep-dialog.service';
import { CustomDialogComponent } from './components/custom-dialog/custom-dialog.component';

@NgModule({
  imports: [CommonModule, TranslocoModule, DialogModule.forRoot({})],
  providers: [MepDialogService],
  declarations: [
    CustomDialogComponent
  ],
})
export class SharedUserInterfaceMepDialogUtilModule {}
