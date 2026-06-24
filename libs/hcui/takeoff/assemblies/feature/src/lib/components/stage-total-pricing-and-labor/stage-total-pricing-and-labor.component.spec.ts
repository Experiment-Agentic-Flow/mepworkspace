import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from '../assembly-total-pricing-and-labor/configuration/assembly-total-pricing-and-labor-column-definition';
import { StageTotalPricingAndLaborComponent } from './stage-total-pricing-and-labor.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { getCurrencySymbol } from '@angular/common';
import { StageHeader } from '@hcworkspace/hcui/takeoff/assemblies/model';

describe('StageTotalPricingAndLaborComponent', () => {
  let component: StageTotalPricingAndLaborComponent;
  let fixture: ComponentFixture<StageTotalPricingAndLaborComponent>;
  let assemblyFacadeMock: AssemblyFacade;
  let estimatesApiMock: EstimatesApi;
  let selectedStageHeaderSignal: WritableSignal<StageHeader | undefined>;

  beforeEach(async () => {
    jest.clearAllMocks();

    selectedStageHeaderSignal = signal(undefined);
    assemblyFacadeMock = MockService(AssemblyFacade, {
      selectedStageHeader: selectedStageHeaderSignal,
    });
    estimatesApiMock = MockService(EstimatesApi, { currency: signal('USD') });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: AssemblyFacade, useValue: assemblyFacadeMock },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(StageTotalPricingAndLaborComponent, {
        set: {
          imports: [MockModule(SharedUserInterfaceMepGridModule), TranslocoModule],
          providers: [AssemblyTotalPricingAndLaborGridColumnDefinition],
        },
      })
      .compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(StageTotalPricingAndLaborComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create when component is initialized', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('grid configuration', () => {
    it('should set grid options with correct column properties', () => {
      initComponent();

      expect(component.gridOptions.columns[0]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'laborTotal',
          alignment: 'right',
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
        })
      );
      expect(component.gridOptions.columns[1]).toEqual(
        expect.objectContaining({
          allowEditing: false,
          dataField: 'priceTotal',
          alignment: 'right',
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
        })
      );
    });

    it('should include currency symbol in price column caption', () => {
      initComponent();

      const expectedSymbol = getCurrencySymbol('USD', 'narrow');
      expect(component.gridOptions.columns[1].caption).toContain(expectedSymbol);
    });

    it('should set selection mode to none', () => {
      initComponent();

      expect(component.gridOptions.selection.mode).toBe('none');
    });

    it('should configure grid with allowColumnResizing and no reordering', () => {
      initComponent();

      expect(component.gridOptions.allowColumnResizing).toBe(true);
      expect(component.gridOptions.allowColumnReordering).toBe(false);
    });

    it('should configure editing mode as cell', () => {
      initComponent();

      expect(component.gridOptions.editing.mode).toBe('cell');
    });
  });

  describe('datasource from selectedStageHeader', () => {
    it('should return dataSource with zeros when selectedStageHeader is undefined', () => {
      initComponent();

      expect(component.dataSource()).toEqual([{ laborTotal: 0, priceTotal: 0 }]);
    });

    it('should return dataSource from selectedStageHeader totalLabor and totalPrice', () => {
      selectedStageHeaderSignal.set({
        headerKey: 'key-1',
        totalLabor: 42,
        totalPrice: 150,
      } as StageHeader);
      initComponent();

      expect(component.dataSource()).toEqual([{ laborTotal: 42, priceTotal: 150 }]);
    });

    it('should update dataSource when selectedStageHeader signal changes', () => {
      initComponent();

      selectedStageHeaderSignal.set({
        headerKey: 'key-1',
        totalLabor: 10,
        totalPrice: 20,
      } as StageHeader);

      expect(component.dataSource()).toEqual([{ laborTotal: 10, priceTotal: 20 }]);
    });
  });
});
