import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffAddCustomItemComponent } from './takeoff-add-custom-item.component';

describe('TakeoffAddCustomItemComponent', () => {
  let component: TakeoffAddCustomItemComponent;
  let fixture: ComponentFixture<TakeoffAddCustomItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffAddCustomItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
