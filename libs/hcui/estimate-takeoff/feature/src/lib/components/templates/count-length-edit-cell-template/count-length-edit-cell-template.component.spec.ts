import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountLengthEditCellTemplateComponent } from './count-length-edit-cell-template.component';

describe('CountLengthEditCellTemplateComponent', () => {
  let component: CountLengthEditCellTemplateComponent;
  let fixture: ComponentFixture<CountLengthEditCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CountLengthEditCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CountLengthEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
