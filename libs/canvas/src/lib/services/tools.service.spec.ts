import { TestBed, inject } from '@angular/core/testing';
import { ToolsService } from './tools.service';

import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { COMMAND, CanvasCommand } from '@hcworkspace/data-models/estimate-models';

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

  describe('buildCommand', ()=>{
    it('should build a start takeoff command', inject([ToolsService], (service: ToolsService) =>{
      const commandRequest = {command: COMMAND.startRun,
        commandArgs: { systemColor: 'color1', type: 'count', materialJointId: 'materialJointId', systemId: 'systemId'  },
        message: 'add takeoff'}
      let result$ = service.buildCommand(commandRequest);
        result$.subscribe((command: CanvasCommand)=>{
          expect(command).toBeTruthy();
          expect(command.name).toBe('command: add takeoff');

        })

    }));

    it('should build an end takeoff command', inject([ToolsService], (service: ToolsService) =>{
      const commandRequest = {command: COMMAND.endRun,
        commandArgs: null,
        message: 'end takeoff'}
      let result$ = service.buildCommand(commandRequest);
        result$.subscribe((command: CanvasCommand)=>{
          expect(command).toBeTruthy();
          expect(command.name).toBe('endRun');

        })

    }));

    it('should build a cancel takeoff command', inject([ToolsService], (service: ToolsService) =>{
      const commandRequest = {command: COMMAND.cancelRun,
        commandArgs: null,
        message: 'cancel takeoff'}
      let result$ = service.buildCommand(commandRequest);
        result$.subscribe((command: CanvasCommand)=>{
          expect(command).toBeTruthy();
          expect(command.name).toBe('Cancel Run');
        })
    }));

    it('should build a delete takeoff command', inject([ToolsService], (service: ToolsService) =>{
      const commandRequest = {command: COMMAND.deleteByTakeoffId,
        commandArgs: null,
        message: 'delete takeoff'}
      let result$ = service.buildCommand(commandRequest);
        result$.subscribe((command: CanvasCommand)=>{
          expect(command).toBeTruthy();
          expect(command.name).toBe('Delete Takeoff');
        })
    }));

  });

  it('should validate takeoff args', () => {

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const goodArgs = {
      id: 'myid',
      takeoffId: 'mytakeoffId',
      systemId: 'mySystemId',
      sizeId: 'mySizeId',
      type: 'type',
      systemColor: 'systemColor'
    }

    const badArgs = {
      id: '',
      takeoffId: '',
      systemId: '',
      sizeId: '',
      type: '',
      systemColor: ''
    }

    const goodResult = toolsService.validateTakeoffArgs(goodArgs);
    const badResult = toolsService.validateTakeoffArgs(badArgs);

    expect(goodResult).toBeTruthy();
    expect(badResult).toBeFalsy();
  });

  it('should translate takeoff command', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.buildAddTakeoffCommand(<any>{});

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should translate tools name', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.getTools(<any>{}, <any>{});

    expect(translationSpy).toHaveBeenCalledTimes(10);
  });
});
