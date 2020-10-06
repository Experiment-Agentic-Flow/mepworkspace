import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SocketService } from './socket.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access'
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';

describe('SocketService', () => {
  beforeEach(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }



    const drawingsFacade: DrawingsFacade = <any>{
      loadAll() { },
      loadAllScales() { },
      get allDrawings$() { return; },
      get loaded$() { return; },
      get scalesLoaded$() { return; }
    };

    TestBed.configureTestingModule({
    imports:[HttpClientTestingModule],
    providers: [
      { provide: DrawingsFacade, useFactory: () => drawingsFacade },
      { provide: LogsFacade, useFactory: () => logsFacade},
      { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
      {provide: PersistConfigService, useValue: {}}]
  })});

  it('should be created', () => {
    const service: SocketService = TestBed.get(SocketService);
    expect(service).toBeTruthy();
  });
});
