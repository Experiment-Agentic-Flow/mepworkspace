import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockProviderModule } from './mock-provider/mock-provider.module';

@NgModule({
  imports: [CommonModule, MockProviderModule]
})
export class SharedContentProvidersModule {}
