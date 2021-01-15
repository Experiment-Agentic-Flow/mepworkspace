import { async, TestBed } from '@angular/core/testing';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { PersistConfigService } from './config/services/persist-config.service';
import { PersistModule } from './persist.module';

describe('PersistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [        
        PersistModule.forRoot(<any>{production: true})
      ]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PersistModule).toBeDefined();
  }); 

  it('should check forRoot', () => {
    const config = <PersistConfig> {};
    const result = PersistModule.forRoot(config)

    expect(result.ngModule).toBe(PersistModule);
    expect(result.providers.length).toBe(1);
    expect((<any>(result.providers[0])).provide).toBe(PersistConfigService);
    expect((<any>(result.providers[0])).useValue).toBe(config)
  });
});
