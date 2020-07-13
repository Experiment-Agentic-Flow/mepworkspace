import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleOptionListComponent } from './single-option-list.component';

describe('SingleOptionListComponent', () => {
  let component: SingleOptionListComponent;
  let fixture: ComponentFixture<SingleOptionListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SingleOptionListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleOptionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
