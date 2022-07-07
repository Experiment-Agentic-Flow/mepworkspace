import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NewSizeComponent } from './new-size.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CustomMultiSizeDataViewModel } from '@hcworkspace/hcui/legacy/takeoff/data-access';

describe('NewSizeComponent', () => {
  let component: NewSizeComponent;
  let fixture: ComponentFixture<NewSizeComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
        declarations: [NewSizeComponent],
        providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(NewSizeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit, it shouid emit on submit', () => {
    component.newSizeForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        },
      },
    };
    const spy = spyOn(component.createCustomSize, 'emit');
    component.sizeData = new CustomMultiSizeDataViewModel();

    component.onFormSubmit();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit on cancel', () => {
    component.isSizeTwoDisabled = false;
    component.isSizeThreeDisabled = false;
    component.newSizeForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        },
      },
    };
    const spy = spyOn(component.cancelItem, 'emit');
    component.onCancel();
    expect(spy).toHaveBeenCalled();
    expect(component.isSizeTwoDisabled).toEqual(true);
    expect(component.isSizeThreeDisabled).toEqual(true);
  });

  it('should enable on size one changed', () => {
    component.sizeOneChanged();
    expect(component.isSizeTwoDisabled).toBe(false);
  });

  it('should enable on size two changed', () => {
    component.sizeTwoChanged();
    expect(component.isSizeThreeDisabled).toBe(false);
  });
});
