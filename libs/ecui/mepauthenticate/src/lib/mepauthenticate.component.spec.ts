import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MepauthenticateComponent } from './mepauthenticate.component';

describe('MepauthenticateComponent', () => {
  let component: MepauthenticateComponent;
  let fixture: ComponentFixture<MepauthenticateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MepauthenticateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MepauthenticateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
