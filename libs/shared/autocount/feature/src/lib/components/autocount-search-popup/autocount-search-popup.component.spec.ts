import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { CropImageService } from '../../application-services/crop-image.service';
import { AutoCountSearchPopupComponent } from './autocount-search-popup.component';

describe('AutocountSearchPopupComponent', () => {
  let component: AutoCountSearchPopupComponent;
  let fixture: ComponentFixture<AutoCountSearchPopupComponent>;

  let autocountFacade: AutocountFacade;
  let cropImageService: CropImageService;
  const promisedData = ['__test__'];

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    cropImageService = MockService(CropImageService);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [
        DxPopupTestDoubleComponent,
        DxSliderTestDoubleComponent,
        DxoTooltipTestDoubleComponent,
        AutoCountSearchPopupComponent,
      ],
      providers: [
        FormBuilder,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: CropImageService,
          useValue: cropImageService,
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

  describe('init()', () => {
    beforeEach(() => {
      spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(promisedData));
    });

    it('should call getDataUrls', () => {
      component.init('', {} as PatternSearchArea);

      expect(cropImageService.getDataUrls).toHaveBeenCalled();
    });

    it('should set image data url', async () => {
      await component.init('', {} as PatternSearchArea);

      expect(component.imgDataURL).toEqual(promisedData[0]);
    });
  });

  describe('search()', () => {
    beforeEach(() => {
      spyOn(cropImageService, 'getDataUrls').and.returnValue(Promise.resolve(promisedData));
    });

    it('should emit close event', () => {
      component.init('', {} as PatternSearchArea);
      const closedSpy = spyOn(component.close, 'emit');

      component.search();

      expect(closedSpy).toHaveBeenCalled();
    });

    it('should create pattern search', () => {
      component.searchName.setValue('My Fixture');
      component.selectedConfidence = 65;

      component.init('test-url', {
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

    it('should reset image data url', () => {
      component.init('', {} as PatternSearchArea);
      component.imgDataURL = '_Test_Image_URL_';

      component.search();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      component.init('', {} as PatternSearchArea);
      component.searchName.setValue('My Fixture');

      component.search();

      expect(component.searchName.value).toEqual('');
    });
  });

  describe('cancel()', () => {
    it('should emit close event', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.cancel();

      expect(closedSpy).toHaveBeenCalled();
    });

    it('should reset name', () => {
      component.searchName.setValue('My Fixture');

      component.cancel();

      expect(component.searchName.value).toEqual('');
    });

    it('should reset image data url', () => {
      component.imgDataURL = '_Test_Image_URL_';

      component.cancel();

      expect(component.imgDataURL).toEqual('');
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
    it('should emit close event', () => {
      const closedSpy = spyOn(component.close, 'emit');

      component.editSelection();

      expect(closedSpy).toHaveBeenCalled();
    });

    it('should emit editSearchArea event', () => {
      spyOn(component.editSearchArea, 'emit');

      component.editSelection();

      expect(component.editSearchArea.emit).toHaveBeenCalled();
    });

    it('should reset image data url', () => {
      component.imgDataURL = '_Test_Image_URL_';

      component.editSelection();

      expect(component.imgDataURL).toEqual('');
    });

    it('should reset name', () => {
      component.searchName.setValue('My Fixture');

      component.editSelection();

      expect(component.searchName.value).toEqual('');
    });
  });
});
