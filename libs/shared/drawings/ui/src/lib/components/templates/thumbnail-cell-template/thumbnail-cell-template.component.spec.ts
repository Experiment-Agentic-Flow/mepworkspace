import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';

describe('ThumbnailCellTemplateComponent', () => {
  let component: ThumbnailCellTemplateComponent;
  let fixture: ComponentFixture<ThumbnailCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ThumbnailCellTemplateComponent, DxTemplateTestDoubleDirective, MockComponent(SpinnerDirective)],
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
