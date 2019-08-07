import { TestBed, inject } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ToolsService } from './tools.service';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { LogsFacade } from '@hcworkspace/logger';

describe('ToolsService', () => {
  const logsFacade: LogsFacade = <any> {
    get allLogs$() {return;},
    loadUserLogs() {},
    saveLog(op, msg) {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [
        ToolsService,
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade},
        {provide: PersistConfigService, useValue: {}}
      ]
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));
});
