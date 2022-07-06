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

  it('should apply transformation matrix to the thumbnail image when transformMatrix value is available', () => {
    const data = <any>{
      rotation: 0,
      transformMatrix: {
        a: 1.4521995921818045,
        b: -0.038179240682081825,
        c: 0.03817924068208184,
        d: 1.4521995921818045,
        tx: -70.48335474991482,
        ty: 27.891807674424484,
      },
    };
    const expectedResult = {
      transform:
        'rotate( 0deg) matrix( 1.4521995921818045, -0.038179240682081825, 0.03817924068208184, 1.4521995921818045, 0, 0 )',
    };
    const result = component.getTransformationStyle(data);

    expect(result).toEqual(expectedResult);
  });

  it('should not apply transformation matrix to the thumbnail image when transformMatrix value is "null"', () => {
    const data = <any>{
      rotation: 0,
      transformMatrix: null,
    };
    const expectedResult = { transform: 'rotate(0deg)' };
    const result = component.getTransformationStyle(data);

    expect(result).toEqual(expectedResult);
  });
});
