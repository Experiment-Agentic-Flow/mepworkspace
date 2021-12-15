import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplaceSizeHeaderCellTemplateComponent } from './replace-size-header-cell-template.component';

describe('ReplaceSizeHeaderCellTemplateComponent', () => {
  let component: ReplaceSizeHeaderCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeHeaderCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReplaceSizeHeaderCellTemplateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
