import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConnectedStatusComponent } from './connected-status.component';

describe('ConnectedStatusComponent', () => {
  let component: ConnectedStatusComponent;
  let fixture: ComponentFixture<ConnectedStatusComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConnectedStatusComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConnectedStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
