import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HangersMainDialogComponent } from './hangers-main-dialog.component';

describe('HangersMainDialogComponent', () => {
  let component: HangersMainDialogComponent;
  let fixture: ComponentFixture<HangersMainDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HangersMainDialogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HangersMainDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
