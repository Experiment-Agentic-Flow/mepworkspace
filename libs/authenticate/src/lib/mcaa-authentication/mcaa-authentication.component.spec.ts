import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { McaaAuthenticationComponent } from './mcaa-authentication.component';

describe('McaaAuthenticationComponent', () => {
  let component: McaaAuthenticationComponent;
  let fixture: ComponentFixture<McaaAuthenticationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ McaaAuthenticationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(McaaAuthenticationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
