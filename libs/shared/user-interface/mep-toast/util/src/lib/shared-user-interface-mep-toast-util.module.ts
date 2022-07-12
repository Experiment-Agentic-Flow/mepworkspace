import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { DialogModule } from '@ngneat/dialog';
import { MepToastService } from './services/mep-toast.service';

@NgModule({
  imports: [CommonModule, TranslocoModule, DialogModule.forRoot({})],
  providers: [MepToastService],
  declarations: [],
})
export class SharedUserInterfaceMepToastUtilModule {}
