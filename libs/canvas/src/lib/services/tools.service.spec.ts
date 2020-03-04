import { TestBed, inject } from '@angular/core/testing';
import { ToolsService } from './tools.service';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ToolsService', () => {
  const logsFacade: LogsFacade = <any> {
    get allLogs$() {return;},
    loadUserLogs() {},
    saveLog(op, msg) {}
  }

  const translocoServiceStub: TranslocoService = <any>{
    translate() {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
      providers: [
        ToolsService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));

  it('should translate takeoff command', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.get(ToolsService);
    toolsService.buildAddTakeoffCommand(<any>{});

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should translate tools name', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.get(ToolsService);
    toolsService.getTools(<any>{}, <any>{});

    expect(translationSpy).toHaveBeenCalledTimes(5);
  });
});
