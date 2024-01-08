import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { UnableToEditAssemblyPopup } from './unable-to-edit-assembly-pop-up.component';

describe('UnableToEditAssemblyPopup', () => {
  let component: UnableToEditAssemblyPopup;
  let fixture: ComponentFixture<UnableToEditAssemblyPopup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [UnableToEditAssemblyPopup, DxPopupTestDoubleComponent, DxTemplateTestDoubleDirective],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UnableToEditAssemblyPopup);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClose', () => {
    it('should emit closed', () => {
      spyOn(component.closed, 'emit');
      component.onClose();
      expect(component.closed.emit).toHaveBeenCalled();
    });
  });
});