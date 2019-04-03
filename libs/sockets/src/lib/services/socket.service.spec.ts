import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SocketService } from './socket.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { of } from 'rxjs';

describe('SocketService', () => {
  beforeEach(() => {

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
      { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
      {provide: PersistConfigService, useValue: {}}]
  })});

  it('should be created', () => {
    const service: SocketService = TestBed.get(SocketService);
    expect(service).toBeTruthy();
  });
});
