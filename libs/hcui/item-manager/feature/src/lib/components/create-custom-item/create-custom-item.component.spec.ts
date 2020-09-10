import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCustomItemComponent } from './create-custom-item.component';

describe('CreateCustomItemComponent', () => {
  let component: CreateCustomItemComponent;
  let fixture: ComponentFixture<CreateCustomItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateCustomItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
