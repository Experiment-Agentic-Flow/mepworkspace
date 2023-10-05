/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrimaryDrawingWindowComponent } from './primary-drawing-window.component';

describe('PrimaryDrawingWindowComponent', () => {
  let component: PrimaryDrawingWindowComponent;
  let fixture: ComponentFixture<PrimaryDrawingWindowComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PrimaryDrawingWindowComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrimaryDrawingWindowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
