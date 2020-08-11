import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffToolbarComponent } from './takeoff-toolbar.component';

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffToolbarComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
