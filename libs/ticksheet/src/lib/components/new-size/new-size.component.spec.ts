import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSizeComponent } from './new-size.component';

describe('NewSizeComponent', () => {
  let component: NewSizeComponent;
  let fixture: ComponentFixture<NewSizeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewSizeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewSizeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
