import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentDataService } from './services/content-data.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    ContentDataService
  ]
})
export class ContentDataModule {}
