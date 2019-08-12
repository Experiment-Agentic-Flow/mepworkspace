import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContentDataService } from './services/contentDataService';

@NgModule({
  imports: [CommonModule],
  providers: [
    ContentDataService
  ]
})
export class ContentDataModule {}
