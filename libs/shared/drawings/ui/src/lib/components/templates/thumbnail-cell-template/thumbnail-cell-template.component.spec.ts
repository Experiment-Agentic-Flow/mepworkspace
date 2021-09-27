import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/devextreme-test-doubles';
import { ThumbnailCellTemplateComponent } from './thumbnail-cell-template.component';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent } from 'ng-mocks';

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
