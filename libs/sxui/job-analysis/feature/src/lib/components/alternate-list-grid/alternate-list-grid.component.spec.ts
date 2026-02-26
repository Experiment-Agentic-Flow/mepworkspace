import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AlternateListGridComponent } from './alternate-list-grid.component';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { MEPDialogOptions, MepDialogService, defaultDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Subject, of } from 'rxjs';
import { DxButtonModule } from 'devextreme-angular';

describe('AlternateListGridComponent', () => {
  let component: AlternateListGridComponent;
  let fixture: ComponentFixture<AlternateListGridComponent>;
  const routerStub = MockService(Router);
  const mockData = [
    {
      jobId: "4232132321",
      id: 1001,
      qty: 2314,
      reqUpc: 119,
      reqManufacturer: "Industry-1",
      parentRequestManufacturer: "Industry-1",
      reqManufacturerCatalogCode: "ABCD",
      alt: 4,
      resUpc: 12345,
      resManufacturer: "ArlingtonIndustries",
      parentResponseManufacturer: "ArlingtonIndustries",
      resManufacturerCatalogCode: "SG38",
      description: "1/8 Saddle Grip",
      price: 14,
      uom: "M",
      matchStatus: "Main Price",
      parentMatchStatus: "Main Price",
      responseStatus: "Alternate Match",
      parentResponseStatus: "Alternate Match",
      altItems: [],
    },
    {
      jobId: "4232132322",
      id: 1002,
      qty: 2315,
      reqUpc: 113,
      reqManufacturer: "Industry-2",
      parentRequestManufacturer: "Industry-2",
      reqManufacturerCatalogCode: "CD",
      alt: 5,
      resUpc: 12346,
      resManufacturer: "ARIndustries",
      parentResponseManufacturer: "ARIndustries",
      resManufacturerCatalogCode: "DG28",
      description: "3/8 Saddle Grip",
      price: 14,
      uom: "N",
      matchStatus: "Main Price",
      parentMatchStatus: "Main Price",
      responseStatus: "Matched by Manufacturer Data",
      parentResponseStatus: "Matched by Manufacturer Data",
      altItems: [
        {
          id: 21,
          qty: null,
          reqUpc: null,
          reqManufacturer: "",
          parentRequestManufacturer: "Industry-2",
          reqManufacturerCatalogCode: "",
          alt: null,
          resUpc: 12345,
          resManufacturer: "ArlingtonIndustries 21",
          parentResponseManufacturer: "ARIndustries",
          resManufacturerCatalogCode: "SG38",
          description: "1/8 Saddle Grip",
          price: 14,
          uom: "M",
          matchStatus: "",
          parentMatchStatus: "Main Price",
          responseStatus: "",
          parentResponseStatus: "Matched by Manufacturer Data",
          alternateSource: "Trimble",
        },
      ],
    },
  ];
  const selectionChangeMockData = [
    {
      event: {
        selectedRowsData: [
          {
            id: 21,
            qty: null,
            reqUpc: null,
            reqManufacturer: "",
            parentRequestManufacturer: "Industry-2",
            reqManufacturerCatalogCode: "",
            alt: null,
            resUpc: 12345,
            resManufacturer: "ArlingtonIndustries 21",
            parentResponseManufacturer: "ARIndustries",
            resManufacturerCatalogCode: "SG38",
            description: "1/8 Saddle Grip",
            price: 14,
            uom: "M",
            matchStatus: "",
            parentMatchStatus: "Main Price",
            responseStatus: "",
            parentResponseStatus: "Matched by Manufacturer Data",
            alternateSource: "Trimble",
          },
        ],
      },
      expectedValue: false,
    },
    {
      event: {
        selectedRowsData: [],
      },
      expectedValue: true,
    },
  ];
  const alternateListMockData = [
    {
      jobId: "4232132321",
      id: 1002,
      qty: 2315,
      reqUpc: 113,
      reqManufacturer: "Industry-2",
      parentRequestManufacturer: "Industry-2",
      reqManufacturerCatalogCode: "CD",
      alt: 5,
      resUpc: 12346,
      resManufacturer: "ARIndustries",
      parentResponseManufacturer: "ARIndustries",
      resManufacturerCatalogCode: "DG28",
      description: "3/8 Saddle Grip",
      price: 14,
      uom: "N",
      matchStatus: "Main Price",
      parentMatchStatus: "Main Price",
      responseStatus: "Matched by Manufacturer Data",
      parentResponseStatus: "Matched by Manufacturer Data",
      altItems: [
        {
          id: 21,
          qty: null,
          reqUpc: null,
          reqManufacturer: "",
          parentRequestManufacturer: "Industry-2",
          reqManufacturerCatalogCode: "",
          alt: null,
          resUpc: 12345,
          resManufacturer: "ArlingtonIndustries 21",
          parentResponseManufacturer: "ARIndustries",
          resManufacturerCatalogCode: "SG38",
          description: "1/8 Saddle Grip",
          price: 14,
          uom: "M",
          matchStatus: "",
          parentMatchStatus: "Main Price",
          responseStatus: "",
          parentResponseStatus: "Matched by Manufacturer Data",
          alternateSource: "Trimble",
        },
      ],
    },
  ];
  let dialogConfirmation: Subject<boolean>;
  let dialogService: MepDialogService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, DxButtonModule
      ],
      declarations: [AlternateListGridComponent],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AlternateListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
      dialogConfirmation = new Subject<boolean>();
      dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onAddItemClick', () => {
    it('should redirect to add alternate items view', () => {
      fixture = TestBed.createComponent(AlternateListGridComponent);
      component = fixture.componentInstance;
      component.jobRequestDetailsData = mockData[0];
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.onAddItemClick();
      expect(router.navigate).toHaveBeenCalledWith(['/jobAnalysis/priceRequestDetails/addAlternateItem'], {
        state: {
          data: mockData[0],
        },
      });
    });
  });

  describe('getAlternateItemsCountText', () => {
    it('should get Alternate Items Count value as 0 Items Found', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(AlternateListGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.jobRequestDetailsData = mockData[0];
      spyOn(component, 'getAlternateItemsCountText').and.callThrough();
      const result = component.getAlternateItemsCountText();
      expect(result).toEqual('0 jobAnalysis.jobAnalysisListGrid.itemsFound');
    });

    it('should get Alternate Items Count value as 1 Items', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(AlternateListGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.jobRequestDetailsData = alternateListMockData[0];
      spyOn(component, 'getAlternateItemsCountText').and.callThrough();
      const result = component.getAlternateItemsCountText();
      expect(result).toEqual('1 jobAnalysis.jobAnalysisListGrid.items');
    });
  });

  describe('onConfirmDelete', () => {
    it(`should delete selected alternate Items`, () => {
      const fixture = TestBed.createComponent(AlternateListGridComponent);
      const component = fixture.componentInstance;
      component.jobRequestDetailsData = mockData[1];
      component.selectedAlternateItems = [mockData[1].altItems[0]];

      component.onConfirmDelete();
    });
  });

  describe('onSelectionChanged', () => {
    selectionChangeMockData.forEach((testData) => {
      it(`should enable or disable delete icon based on checkbox selection: ${testData.expectedValue}`, () => {
        const fixture = TestBed.createComponent(AlternateListGridComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const result = component.onSelectionChanged(testData.event);
        expect(component.disableDeleteIcon).toEqual(testData.expectedValue);
      });
    });
  });

  describe('onDeleteIconClick', () => {
    it(`should show the delete alternates confirmation popup`, () => {
      const fixture = TestBed.createComponent(AlternateListGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.jobRequestDetailsData = mockData[1];
      component.selectedAlternateItems = [mockData[1].altItems[0]];
      component.onDeleteIconClick();
      expect(dialogService.customDialog).toHaveBeenCalledWith({
        title: `${component.translationBaseSelector}.deleteAlternatesTitle`,
        message: `${component.translationBaseSelector}.deleteAlternateConfirmationText`,
        primaryButtonText: `${component.translationBaseSelector}.yesDelete`,
        secondaryButtonText: `${component.translationBaseSelector}.cancel`,
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });
  });
});
