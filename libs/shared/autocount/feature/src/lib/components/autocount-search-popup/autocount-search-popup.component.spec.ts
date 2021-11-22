import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import {
  DxoTooltipTestDoubleComponent,
  DxPopupTestDoubleComponent,
  DxSliderTestDoubleComponent,
} from '@hcworkspace/devextreme-test-doubles';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { PatternSearchArea } from '@hcworkspace/shared/autocount/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AutoCountSearchPopupComponent } from './autocount-search-popup.component';

describe('AutocountSearchPopupComponent', () => {
  let component: AutoCountSearchPopupComponent;
  let fixture: ComponentFixture<AutoCountSearchPopupComponent>;

  let autocountFacade: AutocountFacade;
  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule],
      declarations: [
        DxPopupTestDoubleComponent,
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        AutoCountSearchPopupComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
      ],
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
      component.display('', {} as PatternSearchArea);
      expect(component.isDisplayedModal).toBeTruthy();
    });
  });

  describe('search()', () => {
    it('should hide modal window', () => {
      component.display('', {} as PatternSearchArea);
      expect(component.isDisplayedModal).toBeTruthy();

      component.search();

      expect(component.isDisplayedModal).toBeFalsy();
    });

    it('should create pattern search', () => {
      component.searchName = 'My Fixture';
      component.selectedConfidence = 65;

      component.display('test-url', {
        canvasHeight: 0,
        canvasWidth: 1,
        canvasX: 2,
        canvasY: 3,
        patternHeight: 4,
        patternWidth: 5,
        patternX: 6,
        patternY: 7,
      });
      component.search();

      expect(autocountFacade.createPatternSearch).toHaveBeenCalledWith({
        x: 6,
        y: 7,
        width: 5,
        height: 4,
        confidence: 0.65,
        rotations: [0],
        url: 'test-url',
        name: 'My Fixture',
      });
    });
  });

  describe('cancel()', () => {
    it('should hide modal window', () => {
      component.display('', {} as PatternSearchArea);
      expect(component.isDisplayedModal).toBeTruthy();

      component.cancel();

      expect(component.isDisplayedModal).toBeFalsy();
    });

    it('should reset name', () => {
      component.display('', {} as PatternSearchArea);
      component.searchName = 'My Fixture';

      component.cancel();

      expect(component.searchName).toEqual('');
    });
  });

  describe('formatConfidence()', () => {
    it('result should contain %', () => {
      expect(component.formatConfidence(80)).toEqual('80%');
    });
  });

  describe('formatDegrees()', () => {
    it('result should contain degrees char', () => {
      expect(component.formatDegrees(10)).toEqual('10°');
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
      component.display('', {} as PatternSearchArea);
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

  describe('onChangeRotation()', () => {
    it('should set rotations list for original rotation', () => {
      component.selectedRotation = { value: 'original', label: 'original' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0]);
      expect(component.customRotationResults).toEqual('0');
    });

    it('should set rotations list for cardinal rotation', () => {
      component.selectedRotation = { value: '90', label: '90' };
      component.onChangeRotation();

      expect(component.rotations).toEqual([0, 90, 180, 270]);
      expect(component.customRotationResults).toEqual('0,90,180,270');
    });

    it('should set rotations list for custom rotation', fakeAsync(() => {
      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 15;
      component.customRotationEnd = 85;
      component.customRotationInterval = 15;
      component.onChangeRotation();

      tick(10);

      expect(component.rotations).toEqual([15, 30, 45, 60, 75]);
      expect(component.customRotationResults).toEqual('15,30,45,60,75');
    }));
  });

  describe('onChangedInterval()', () => {
    it('should set custom rotation results', fakeAsync(() => {
      component.selectedRotation = { value: 'custom', label: 'custom' };
      component.customRotationStart = 12;
      component.customRotationEnd = 90;
      component.customRotationInterval = 10;

      component.onChangedInterval();

      tick(10);

      expect(component.rotations).toEqual([12, 22, 32, 42, 52, 62, 72, 82]);
      expect(component.customRotationResults).toEqual('12,22,32,42,52,62,72,82');
    }));
  });
});
