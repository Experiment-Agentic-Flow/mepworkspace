import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { MepToastService } from './services/mep-toast.service';

@NgModule({
  imports: [CommonModule, TranslocoModule],
  providers: [MepToastService],
  declarations: [],
})
export class SharedUserInterfaceMepToastUtilModule {}
