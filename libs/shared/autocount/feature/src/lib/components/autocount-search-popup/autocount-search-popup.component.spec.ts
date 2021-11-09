import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AutoCountSearchPopupComponent } from './autocount-search-popup.component';
import {
  DxPopupTestDoubleComponent,
  DxSliderTestDoubleComponent,
  DxoTooltipTestDoubleComponent,
} from '@hcworkspace/devextreme-test-doubles';

describe('AutocountSearchPopupComponent', () => {
  let component: AutoCountSearchPopupComponent;
  let fixture: ComponentFixture<AutoCountSearchPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        NgSelectModule,
        FormsModule,        
        ReactiveFormsModule,
      ],
      declarations: [
        DxPopupTestDoubleComponent,
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        AutoCountSearchPopupComponent,
      ],
      providers: [FormBuilder, { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSearchPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('display()', () => {
    it('should display modal window', () => {
      expect(component.isDisplayedModal).toBeFalsy();
      component.display();
      expect(component.isDisplayedModal).toBeTruthy();
    });
  });

  describe('search()', () => {
    it('should hide modal window', () => {
      component.display();
      expect(component.isDisplayedModal).toBeTruthy();

      component.search();

      expect(component.isDisplayedModal).toBeFalsy();
    });
  });

  describe('cancel()', () => {
    it('should hide modal window', () => {
      component.display();
      expect(component.isDisplayedModal).toBeTruthy();

      component.cancel();

      expect(component.isDisplayedModal).toBeFalsy();
    });
  });

  describe('formatConfidence()', () => {
    it('confidence should contains %', () => {
      const value = 80;

      expect(component.formatConfidence(value)).toEqual(value + '%');
    });
  });

  describe('formatDegrease()', () => {
    it('the value should contains degrease char', () => {
      const value = 10;

      expect(component.formatDegrease(value)).toEqual(value + '°');
    });
  });

  describe('formatRangeSliderLabel()', () => {
    it('should return "Start" if the value = 0', () => {
      const value = 0;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual('en.graphicalTakeoff.autoCountSearch.customRotationStartLabel');
    });

    it('should return "End" if the value = 360', () => {
      const value = 360;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual('en.graphicalTakeoff.autoCountSearch.customRotationEndLabel');
    });

    it('should return the value as string if value !== 0 or value !==360', () => {
      const value = 10;
      const result = component.formatRangeSliderLabel(value);

      expect(result).toEqual('10');
    });
  });

  describe('editSelection()', () => {
    it('should hide modal dialog', () => {
      component.display();
      expect(component.isDisplayedModal).toBeTruthy();

      component.editSelection();

      expect(component.isDisplayedModal).toBeFalsy();
    });

    it('should emit editSearchArea event', () => {
      spyOn(component.editSearchArea, 'emit');

      component.editSelection();

      expect(component.editSearchArea.emit).toHaveBeenCalled();
    });
  });
});
