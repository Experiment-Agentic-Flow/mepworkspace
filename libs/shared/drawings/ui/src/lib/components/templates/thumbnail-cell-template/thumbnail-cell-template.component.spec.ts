import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MockComponent, MockDirective } from 'ng-mocks';

describe('ThumbnailCellTemplateComponent', () => {
  let component: ThumbnailCellTemplateComponent;
  let fixture: ComponentFixture<ThumbnailCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThumbnailCellTemplateComponent, DxTemplateTestDoubleDirective, MockDirective(SpinnerDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ThumbnailCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
