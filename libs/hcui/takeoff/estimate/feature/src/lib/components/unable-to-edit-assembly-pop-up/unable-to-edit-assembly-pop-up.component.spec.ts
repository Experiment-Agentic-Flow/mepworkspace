import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UnableToEditAssemblyPopup } from './unable-to-edit-assembly-pop-up.component';

describe('UnableToEditAssemblyPopup', () => {
  let component: UnableToEditAssemblyPopup;
  let fixture: ComponentFixture<UnableToEditAssemblyPopup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        })
      ],
      declarations: [UnableToEditAssemblyPopup, DxPopupTestDoubleComponent, DxTemplateTestDoubleDirective],
      providers: [
        provideZoneChangeDetection()
      ]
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
      jest.spyOn(component.closed, 'emit');
      component.onClose();
      expect(component.closed.emit).toHaveBeenCalled();
    });
  });
});