import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignPointOfContactComponent } from './assign-point-of-contact.component';

describe('AssignPointOfContactComponent', () => {
  let component: AssignPointOfContactComponent;
  let fixture: ComponentFixture<AssignPointOfContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignPointOfContactComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignPointOfContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
