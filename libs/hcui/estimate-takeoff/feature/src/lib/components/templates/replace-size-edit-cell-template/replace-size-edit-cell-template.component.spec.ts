import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplaceSizeEditCellTemplateComponent } from './replace-size-edit-cell-template.component';

describe('ReplaceSizeEditCellTemplateComponent', () => {
  let component: ReplaceSizeEditCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeEditCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReplaceSizeEditCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
