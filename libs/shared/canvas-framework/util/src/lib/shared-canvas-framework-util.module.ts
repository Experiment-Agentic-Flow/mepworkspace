import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';

@NgModule({
  imports: [CommonModule],
  providers: [FabricExtensionsService]
})
export class SharedCanvasFrameworkUtilModule {}
