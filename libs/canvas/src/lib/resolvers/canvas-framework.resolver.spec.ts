import { TestBed } from '@angular/core/testing';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { EMPTY, of } from 'rxjs';
import { last } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { CanvasFrameworkResolver } from './canvas-framework.resolver';

describe('Canvas Framework Resolver', () => {
  let subject: CanvasFrameworkResolver;

  const stateService: Partial<StateService> = {
    newCanvasFramework$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: StateService, useFactory: () => stateService }],
    });
  });

  it('should be created', () => {
    subject = TestBed.inject(CanvasFrameworkResolver);
    expect(subject).toBeDefined();
  });

  it('should resolve with null if feature flag TruEst_NewCanvasFramework is false', (done) => {
    stateService.newCanvasFramework$ = of(false);
    subject = TestBed.inject(CanvasFrameworkResolver);

    subject
      .resolve()
      .pipe(last())
      .subscribe((result) => {
        expect(result).toBe(null);
        done();
      });
  });

  it('should resolve with IMEPCanvas if feature flag TruEst_NewCanvasFramework is true', (done) => {
    stateService.newCanvasFramework$ = of(true);
    subject = TestBed.inject(CanvasFrameworkResolver);

    subject
      .resolve()
      .pipe(last())
      .subscribe((result) => {
        expect(result).toBeDefined();
        expect(result instanceof CanvasManager).toBe(true);
        done();
      });
  });
});
