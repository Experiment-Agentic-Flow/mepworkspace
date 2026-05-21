import { Injectable, signal } from '@angular/core';

@Injectable()
export class FileProcessingStepLoadingService {
  readonly isLoading = signal(false);

  markLoading(): void {
    this.isLoading.set(true);
  }

  markLoaded(): void {
    this.isLoading.set(false);
  }
}
