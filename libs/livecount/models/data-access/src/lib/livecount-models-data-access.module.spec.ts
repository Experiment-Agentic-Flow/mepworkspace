import { async, TestBed } from '@angular/core/testing';
import { LivecountModelsDataAccessModule } from './livecount-models-data-access.module';

describe('LivecountModelsDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LivecountModelsDataAccessModule],
    }).compileComponents();
  }));

  it('should have a module definition', () => {
    expect(LivecountModelsDataAccessModule).toBeDefined();
    expect(
      LivecountModelsDataAccessModule.forRoot({
        psetsURI: 'https://pset-test.uri.comlibs/',
        connectURI: 'https://app.connect-uri.com',
        model3DQuantityTakeoffURI: 'http://quantityTakeoff/service',
        modelsServiceURI: 'https://model-test-uri.com.com/models/',
      })
    ).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
