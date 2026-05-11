import { Injectable, signal } from '@angular/core';

@Injectable()
export class FileProcessingNavigationService {
  private readonly _skipGuard = signal(false);

  skipGuard(): boolean {
    const value = this._skipGuard();
    this._skipGuard.set(false);
    return value;
  }

  setSkipGuard(): void {
    this._skipGuard.set(true);
  }

  resetSkipGuard(): void {
    this._skipGuard.set(false);
  }
}
