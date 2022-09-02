import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiLegacyLuckinsModule } from './hcui-legacy-luckins.module';
import { LuckinsConfig } from '..';

describe('HcuiLegacyLuckinsModule', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiLegacyLuckinsModule],
      }).compileComponents();
    })
  );

  it('should create', () => {
    expect(HcuiLegacyLuckinsModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <LuckinsConfig>{};
    const result = HcuiLegacyLuckinsModule.forRoot(config);

    expect(result.ngModule).toBe(HcuiLegacyLuckinsModule);
    expect(result.providers.length).toBe(1);
    expect((<any>result.providers[0]).provide).toBe(LuckinsConfig);
    expect((<any>result.providers[0]).useValue).toBe(config);
  });
});
