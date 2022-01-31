import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplaceSizeCellTemplateComponent } from './replace-size-cell-template.component';

describe('ReplaceSizeCellTemplateComponent', () => {
  let component: ReplaceSizeCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReplaceSizeCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
