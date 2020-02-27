import { TestBed } from '@angular/core/testing';
import { CloseoutService } from './closeout.service';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';

describe('CloseoutService', () => {

  const config: PersistConfig = <any>{ };
  beforeEach(() => TestBed.configureTestingModule({
    imports: [
      HttpClientTestingModule
    ],

    providers: [
      CloseoutService,
      { provide: PersistConfigService, useFactory: () => config }
    ]
  }));

  it('should be created', () => {
    const service: CloseoutService = TestBed.get(CloseoutService);
    expect(service).toBeTruthy();
  });
});
