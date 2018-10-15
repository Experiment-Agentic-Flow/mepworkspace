import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemhostComponent } from './systemhost.component';

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemhostComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
