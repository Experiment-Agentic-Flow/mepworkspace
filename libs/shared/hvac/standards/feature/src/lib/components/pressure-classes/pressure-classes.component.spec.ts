import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { PressureClassesComponent } from './pressure-classes.component';
import { CUSTOM_ELEMENTS_SCHEMA} from '@angular/core';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('PressureClassesComponent', () => {
  let component: PressureClassesComponent;
  let fixture: ComponentFixture<PressureClassesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [PressureClassesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [TranslocoTestingModule, TranslocoLocaleModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
