import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleOptionListComponent } from './single-option-list.component';

describe('SingleOptionListComponent', () => {
  let component: SingleOptionListComponent;
  let fixture: ComponentFixture<SingleOptionListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SingleOptionListComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleOptionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
