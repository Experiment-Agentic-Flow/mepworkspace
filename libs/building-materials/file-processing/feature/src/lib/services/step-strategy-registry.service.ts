import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { FileProcessingStepStrategy } from '@hcworkspace/building-materials/file-processing/model';

@Injectable()
export class StepStrategyRegistryService {
  private readonly _strategy = signal<FileProcessingStepStrategy | null>(null);
  private readonly _actionSuccess$ = new Subject<void>();

  readonly currentStrategy = this._strategy.asReadonly();
  readonly actionSuccess$ = this._actionSuccess$.asObservable();

  register(strategy: FileProcessingStepStrategy): void {
    this._strategy.set(strategy);
  }

  clear(): void {
    this._strategy.set(null);
  }

  notifySuccess(): void {
    this._actionSuccess$.next();
  }
}

