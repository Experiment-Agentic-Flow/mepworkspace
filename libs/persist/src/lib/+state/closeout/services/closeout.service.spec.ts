import { TestBed } from '@angular/core/testing';

import { CloseoutService } from './closeout.service';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '../../../config/models/PersistConfig';
import { HttpClientTestingModule } from '@angular/common/http/testing';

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
