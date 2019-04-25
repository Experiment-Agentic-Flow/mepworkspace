import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SocketComponent } from './socket.component';
import { ConnectedStatusComponent } from '../../components/connected-status/connected-status.component';
import { SocketsConfig } from '../../config/sockets.config';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';

describe('SocketComponent', () => {
  let component: SocketComponent;
  let fixture: ComponentFixture<SocketComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SocketComponent, ConnectedStatusComponent ],
      providers: [
        { provide: SocketsConfig, useValue: {}},
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SocketComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
