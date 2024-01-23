import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from './components/snackbar/snackbar.component';
import { FeatureSnackbarComponent } from './components/feature-snackbar/feature-snackbar.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SnackbarComponent, FeatureSnackbarComponent],
  exports: [SnackbarComponent, FeatureSnackbarComponent],
})
export class SharedUserInterfaceMepSnackbarModule {}
