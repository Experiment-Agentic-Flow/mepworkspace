import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { SpecificationValueMappingComponent } from './specification-value-mapping.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { DxButtonModule } from 'devextreme-angular';

describe('specificationValueMappingComponent', () => {
  let component: SpecificationValueMappingComponent;
  let fixture: ComponentFixture<SpecificationValueMappingComponent>;

  const specificationValueData = [
    {
      id: 1,
      propertyName: 'Material 1',
      suggestedMapValue: '2',
      userInputValue: '1',
      mappedStatus: true,
      specificationPropertyValueGridData: [
        {
          id: 1,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: 'Steel',
          mapStatus: 'User Input',
        },
        {
          id: 2,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: 'Steel',
          mapStatus: 'User Input',
        },
        {
          id: 3,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: 'Steel',
          mapStatus: 'User Input',
        },
      ],
    },
    {
      id: 2,
      propertyName: 'Material 1',
      suggestedMapValue: '2',
      userInputValue: '1',
      mappedStatus: false,
      specificationPropertyValueGridData: [
        {
          id: 1,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: 'Steel',
          mapStatus: 'User Input',
        },
        {
          id: 2,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: '',
          mapStatus: 'User Input',
        },
        {
          id: 3,
          sourceSpecificationValue: 'Stainless Steel',
          specificationValue: 'Steel',
          specificationUOM: '',
          mapStatus: 'User Input',
        },
      ],
    },
  ];

  const toastServiceStub = MockService(MepToastService, {
    success: () => {},
    error: () => {},
  });

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxButtonModule,
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      declarations: [SpecificationValueMappingComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SpecificationValueMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  it('should populate dropdown with correct values', () => {
    const fixture = TestBed.createComponent(SpecificationValueMappingComponent);
    const component = fixture.componentInstance;
    const expectedValues = component.filterOptions;
    const actualValues = [];
    const options = ['Show All', 'Mapped', 'Not Mapped'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });

  it('should assign the selected filtered value', () => {
    let event = { itemData: 'Mapped' };
    spyOn(component, 'onItemClick').and.callThrough();
    component.onItemClick(event);
    expect(component.onItemClick).toHaveBeenCalled();
  });

  describe('should change mapped status and enable/disable complete button', () => {
    const cases = [
      {
        buttonFlag: false,
        propertyValueData: [
          {
            id: 1,
            propertyName: 'Material 1',
            suggestedMapValue: '2',
            userInputValue: '1',
            mappedStatus: true,
            specificationPropertyValueGridData: [
              {
                id: 1,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: 'Steel',
                mapStatus: 'User Input',
              },
              {
                id: 2,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: 'Steel',
                mapStatus: 'User Input',
              },
              {
                id: 3,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: 'Steel',
                mapStatus: 'User Input',
              },
            ],
          },
        ],
      },
      {
        buttonFlag: true,
        propertyValueData: [
          {
            id: 1,
            propertyName: 'Material 1',
            suggestedMapValue: '2',
            userInputValue: '1',
            mappedStatus: false,
            specificationPropertyValueGridData: [
              {
                id: 1,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: '',
                mapStatus: 'User Input',
              },
              {
                id: 2,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: '',
                mapStatus: 'User Input',
              },
              {
                id: 3,
                sourceSpecificationValue: 'Stainless Steel',
                specificationValue: 'Steel',
                specificationUOM: '',
                mapStatus: 'User Input',
              },
            ],
          },
        ],
      },
    ];
    cases.forEach((data) => {
      it('should enable/disable complete button', () => {
        component.specificationPropertyMappingValues = data.propertyValueData;
        component.newSpecificationPropertyMappingArray = data.propertyValueData;
        spyOn(component, 'updateMappedStatus').and.callThrough();
        component.updateMappedStatus();
        expect(component.disabledCompleteFlag).toEqual(data.buttonFlag);
        expect(component.updateMappedStatus).toHaveBeenCalled();
      });
    });
  });

  describe('should change filtered text', () => {
    const cases = [{ itemData: 'Mapped' }, { itemData: 'Not Mapped' }, { itemData: 'Show All' }];
    cases.forEach((data) => {
      it('should assign the selected text to filter', () => {
        fixture.detectChanges();
        spyOn(component, 'onItemClick').and.callThrough();
        component.onItemClick(data);
        expect(component.filteredValue).toEqual(data.itemData);
      });
    });
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        uomValue: 'Group 1',
        uomDescription: 'Header',
        expected: false,
      },
      {
        uomValue: '',
        uomDescription: '',
        expected: true,
      },
    ];

    cases.forEach((data) => {
      it('should disable/enable submit button', () => {
        component.uomValue = data.uomValue;
        component.uomDescription = data.uomDescription;
        spyOn(component, 'disabledSubmitButton').and.callThrough();
        const result = component.disabledSubmitButton();
        expect(result).toEqual(data.expected);
      });
    });
  });

  it('should close add new UOM dialog on submit', () => {
    let data = {
      id: 1,
      sourceSpecificationValue: 'Pound',
      specificationValue: null,
      specificationUOM: null,
      mapStatus: 'User Input',
    };
    component.isUOMDialogVisible = true;
    component.newSpecification = data;
    spyOn(component, 'onSubmitNewPropertyValue').and.callThrough();
    component.onSubmitNewPropertyValue();
    expect(component.isUOMDialogVisible).toBeFalsy();
  });

  it('should open add new UOM dialog', fakeAsync(() => {
    let data = {
      id: 1,
      sourceSpecificationValue: 'Stainless Steel',
      specificationValue: 'Steel',
      specificationUOM: '',
      mapStatus: 'User Input',
    };
    spyOn(component, 'onAddNewUOMDialogOpen').and.callThrough();
    component.onAddNewUOMDialogOpen(data);
    tick(500);
    expect(component.onAddNewUOMDialogOpen).toHaveBeenCalled();
    discardPeriodicTasks();
  }));

  describe('should filter data based on filtered value', () => {
    const cases = [
      {
        newValue: 'Show All',
        propertyValueData: specificationValueData,
      },
      {
        newValue: 'Mapped',
        propertyValueData: specificationValueData,
      },
      {
        newValue: 'Not Mapped',
        propertyValueData: specificationValueData,
      },
    ];
    cases.forEach((data) => {
      it('should return filtered data', () => {
        component.newSpecificationPropertyMappingArray = data.propertyValueData;
        component.specificationPropertyMappingValues = data.propertyValueData;
        component.filteredValue = data.newValue;
        spyOn(component, 'filterPropertyMappingData').and.callThrough();
        component.filterPropertyMappingData();
        expect(component.filterPropertyMappingData).toHaveBeenCalled();
      });
    });
  });

  describe('canDeactivate Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.canDeactivate();

        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.canDeactivate).toBeTruthy();
      });
    });
  });

  it('should close add new UOM dialog', () => {
    component.isUOMDialogVisible = true;
    spyOn(component, 'onAddNewUOMDialogClose').and.callThrough();
    component.onAddNewUOMDialogClose();
    expect(component.isUOMDialogVisible).toBeFalsy();
  });
});
