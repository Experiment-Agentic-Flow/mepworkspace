import { waitForAsync, TestBed } from '@angular/core/testing';
import { LuckinsModule } from './luckins.module';
import { LuckinsConfig } from '..';

describe('LuckinsModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [LuckinsModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(LuckinsModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <LuckinsConfig>{};
    const result = LuckinsModule.forRoot(config);

    expect(result.ngModule).toBe(LuckinsModule);
    expect(result.providers.length).toBe(1);
    expect((<any>result.providers[0]).provide).toBe(LuckinsConfig);
    expect((<any>result.providers[0]).useValue).toBe(config);
  });
});
