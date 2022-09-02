import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwinePersistModule } from './twine-persist.module';
import { TwinePersistConfigService } from './config/services/twine-persist-config.service';

describe('TwinePersistModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwinePersistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwinePersistModule).toBeDefined();
  });

  it('should check forRoot', () => {
    const config = <any>{
      costLibraryURI: 'https://dev-costLibraryTest',
      wbsURI: 'https://dev-wbsTest',
      unitURI: 'https://dev-unitTest',
      takeoffURI: 'https://dev-takeoffTest'
    };
    const result = TwinePersistModule.forRoot(config)

    expect(result.ngModule).toBe(TwinePersistModule);
    expect(result.providers.length).toBe(1);
    expect((<any>(result.providers[0])).provide).toBe(TwinePersistConfigService);
    expect((<any>(result.providers[0])).useValue).toBe(config)
  });
});
