import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PressureClassesComponent } from './pressure-classes.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;
  const translocoServiceStub = MockService(TranslocoService, <any>{
    selectTranslate(key) {
      return of(key);
    },
    translate(key) {
      return key;
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [TranslocoTestingModule, TranslocoLocaleModule, PressureClassesComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
      ],
    })
      .compileComponents();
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
      expect(component.isSelectShapeDisabled).toBeTruthy();
    });
  });

  describe('onPanelClosed', () => {
    it('should set isSelectShapeDisabled to false', () => {
      component.onPanelClosed();
      expect(component.isSelectShapeDisabled).toBeFalsy();
    });
  });

});
