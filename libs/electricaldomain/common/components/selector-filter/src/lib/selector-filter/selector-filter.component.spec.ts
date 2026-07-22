import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EVENT_ED_PD_SELECTOR } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { SelectorFilterComponent } from './selector-filter.component';

jest.mock('@hcworkspace/shared/platform/gainsight/util', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({})),
}));

describe('SelectorFilterComponent', () => {
  let component: SelectorFilterComponent<string>;
  let fixture: ComponentFixture<SelectorFilterComponent<string>>;
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        SelectorFilterComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection(), { provide: AptrinsicService, useValue: aptrinsicService }],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectorFilterComponent<string>);
    component = fixture.componentInstance;
    ((component.filterId = 'xyz'),
      (component.filterOptions = {
        options: [
          { displayValue: 'display 1st option', isSelected: false, value: '1st option', count: 1 },
          { displayValue: 'display 2nd option', isSelected: false, value: '2nd option', count: 2 },
        ],
      }));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should showSelectorFilter', () => {
    expect(component.showSelectorFilter()).toBe(true);
  });

  it('should onUpdateFilterOption', () => {
    let opt = {
      isSelected: false,
      value: '1st option',
      displayValue: '1st option',
      count: 1,
    };
    let isSelected = true;
    component.onUpdateFilterOption(opt, isSelected);

    expect(component.filterOptions.options.length).toBe(2);

    expect(component.filterOptions.options[0].displayValue).toBe('display 1st option');
    expect(component.filterOptions.options[0].isSelected).toBe(isSelected);
    expect(component.filterOptions.options[0].value).toBe('1st option');

    expect(component.filterOptions.options[1].displayValue).toBe('display 2nd option');
    expect(component.filterOptions.options[1].isSelected).toBe(false);
    expect(component.filterOptions.options[1].value).toBe('2nd option');
  });

  describe('onUpdateFilterOption', () => {
    it('should do nothing when option is not found in filterOptions', () => {
      const emitSpy = jest.spyOn(component.filterUpdated, 'emit');
      const opt = { isSelected: false, value: 'non-existent', displayValue: 'Non Existent', count: 0 };

      component.onUpdateFilterOption(opt, true);

      expect(emitSpy).not.toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
    });

    it('should update isSelected and emit filterUpdated when option is found', () => {
      const emitSpy = jest.spyOn(component.filterUpdated, 'emit');
      const opt = { isSelected: false, value: '1st option', displayValue: 'display 1st option', count: 1 };

      component.onUpdateFilterOption(opt, true);

      expect(component.filterOptions.options[0].isSelected).toBe(true);
      expect(emitSpy).toHaveBeenCalledWith(component.filterOptions);
    });

    it('should call aptrinsicTrack when option is found', () => {
      const opt = { isSelected: false, value: '1st option', displayValue: 'display 1st option', count: 1 };

      component.onUpdateFilterOption(opt, true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        expect.objectContaining({ IsSelected: true, FilterValue: 'display 1st option' })
      );
    });

    describe('buildGainsightPayload - known filterIds', () => {
      const knownFilterCases = [
        { filterId: 'CategoryFilter', expectedFilterType: 'Category' },
        { filterId: 'ManufacturerFilter', expectedFilterType: 'Manufacturer' },
        { filterId: 'FamilyFilter', expectedFilterType: 'Family' },
        { filterId: 'TypeFilter', expectedFilterType: 'Type' },
        { filterId: 'ProtectionFilter', expectedFilterType: 'Protection' },
      ];

      it.each(knownFilterCases)(
        'should use FilterType "$expectedFilterType" for filterId "$filterId"',
        ({ filterId, expectedFilterType }) => {
          component['filterId'] = filterId;
          const opt = { isSelected: false, value: '1st option', displayValue: 'display 1st option', count: 1 };

          component.onUpdateFilterOption(opt, true);

          expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
            EVENT_ED_PD_SELECTOR,
            expect.objectContaining({
              IsSelected: true,
              FilterType: expectedFilterType,
              FilterValue: 'display 1st option',
            })
          );
        }
      );
    });

    it('should use FilterType "Unknown" when filterId is not in FILTER_MAP', () => {
      component['filterId'] = 'UnknownFilter';
      const opt = { isSelected: false, value: '1st option', displayValue: 'display 1st option', count: 1 };

      component.onUpdateFilterOption(opt, true);

      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_PD_SELECTOR,
        expect.objectContaining({
          IsSelected: true,
          FilterType: 'Unknown',
          FilterValue: 'display 1st option',
        })
      );
    });

    describe('useEnforceSelection', () => {
      beforeEach(() => {
        component.useEnforceSelection = true;
      });

      it('should not deselect remaining options when useEnforceSelection is true and isSelected is true', () => {
        component.filterOptions.options[0].isSelected = true;
        component.filterOptions.options[1].isSelected = true;
        const opt = { isSelected: true, value: '1st option', displayValue: 'display 1st option', count: 1 };

        component.onUpdateFilterOption(opt, true);

        expect(component.filterOptions.options[0].isSelected).toBe(true);
        expect(component.filterOptions.options[1].isSelected).toBe(true);
      });

      it('should NOT clear stillSelected when at least one stillSelected item has count > 0', () => {
        component.filterOptions.options[0].isSelected = true; // count = 1 (> 0)
        const opt = { isSelected: true, value: '2nd option', displayValue: 'display 2nd option', count: 2 };

        component.onUpdateFilterOption(opt, false);

        // options[0] remains selected because it has count > 0
        expect(component.filterOptions.options[0].isSelected).toBe(true);
      });

      it('should clear stillSelected when all remaining selected items have count = 0', () => {
        component.filterOptions = {
          options: [
            { displayValue: 'zero count option', isSelected: true, value: 'zero-opt', count: 0 },
            { displayValue: 'target option', isSelected: true, value: 'target', count: 1 },
          ],
        };
        const opt = { isSelected: true, value: 'target', displayValue: 'target option', count: 1 };

        component.onUpdateFilterOption(opt, false);

        // After deselecting 'target', only 'zero-opt' remains selected with count=0,
        // so stillSelected with count > 0 is empty → all stillSelected get deselected
        expect(component.filterOptions.options[0].isSelected).toBe(false);
      });
    });
  });

  it('should update headerText correctly based on selected options', () => {
    component.header = 'Test Header';

    // No options selected initially
    component.filterOptions.options[0].isSelected = false;
    component.filterOptions.options[1].isSelected = false;
    expect(component.headerText()).toEqual('Test Header');

    // Select one option
    component.filterOptions.options[0].isSelected = true;
    expect(component.headerText()).toEqual('Test Header (1 selected)');

    // Select two options
    component.filterOptions.options[1].isSelected = true;
    expect(component.headerText()).toEqual('Test Header (2 selected)');
  });

  it('should clearFilter', () => {
    component.filterOptions.options[0].isSelected = true;
    component.clearFilter();

    expect(component.filterOptions.options.length).toBe(2);

    expect(component.filterOptions.options[0].displayValue).toBe('display 1st option');
    expect(component.filterOptions.options[0].isSelected).toBe(false);
    expect(component.filterOptions.options[0].value).toBe('1st option');

    expect(component.filterOptions.options[1].displayValue).toBe('display 2nd option');
    expect(component.filterOptions.options[1].isSelected).toBe(false);
    expect(component.filterOptions.options[1].value).toBe('2nd option');
  });
});
