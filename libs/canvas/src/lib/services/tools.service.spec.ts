import { TestBed, inject } from '@angular/core/testing';
import { ToolsService } from './tools.service';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ToolsService', () => {
  const logsFacade: LogsFacade = <any> {
    get allLogs$() {return;},
    loadUserLogs() {},
    saveLog(op, msg) {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
      providers: [
        ToolsService,
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade}
      ]
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));
});
