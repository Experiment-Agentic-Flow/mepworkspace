import { waitForAsync, TestBed } from '@angular/core/testing';
import { GainsightModule } from './gainsight.module';
import { GainsightConfigService } from './services/GainsightConfigService';
import { GainsightConfig } from '..';

describe('GainsightModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [GainsightModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(GainsightModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <GainsightConfig> {};
    const result = GainsightModule.forRoot(config)

    expect(result.ngModule).toBe(GainsightModule);
    expect(result.providers.length).toBe(1);
    expect((<any>(result.providers[0])).provide).toBe(GainsightConfigService);
    expect((<any>(result.providers[0])).useValue).toBe(config)
  });
});
