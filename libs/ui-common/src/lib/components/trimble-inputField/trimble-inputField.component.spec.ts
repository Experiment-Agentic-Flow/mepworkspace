import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrimbleInputComponent } from './trimble-input.component';

describe('TrimbleInputComponent', () => {
  let component: TrimbleInputComponent;
  let fixture: ComponentFixture<TrimbleInputComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrimbleInputComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrimbleInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

});
