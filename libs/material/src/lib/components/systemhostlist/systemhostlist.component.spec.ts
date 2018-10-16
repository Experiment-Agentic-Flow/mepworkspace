import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemhostlistComponent } from './systemhostlist.component';

describe('SystemhostlistComponent', () => {
  let component: SystemhostlistComponent;
  let fixture: ComponentFixture<SystemhostlistComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemhostlistComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
