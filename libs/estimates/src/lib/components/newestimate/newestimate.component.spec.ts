import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewestimateComponent } from './newestimate.component';

describe('NewestimateComponent', () => {
  let component: NewestimateComponent;
  let fixture: ComponentFixture<NewestimateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewestimateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
