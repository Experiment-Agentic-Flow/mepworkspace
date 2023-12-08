import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PressureClassesComponent } from './pressure-classes.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, PressureClassesComponent
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PressureClassesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onPanelOpened', () => {
    it('should set isSelectShapeDisabled to true', () => {
      component.onPanelOpened();
      expect(component.isSelectShapeDisabled).toBeTrue();
    });
  });

  describe('onPanelClosed', () => {
    it('should set isSelectShapeDisabled to false', () => {
      component.onPanelClosed();
      expect(component.isSelectShapeDisabled).toBeFalse();
    });
  });

});
