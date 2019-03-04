import { async, TestBed } from '@angular/core/testing';
import { SocketsModule } from './sockets.module';

describe('SocketsModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SocketsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SocketsModule).toBeDefined();
  });
});
