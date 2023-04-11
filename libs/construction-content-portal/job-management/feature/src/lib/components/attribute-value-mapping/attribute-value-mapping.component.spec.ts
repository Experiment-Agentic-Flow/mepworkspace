import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { AttributeValueMappingComponent } from './attribute-value-mapping.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { custom } from 'devextreme/ui/dialog';

describe('AttributeValueMappingComponent', () => {
  let component: AttributeValueMappingComponent;
  let fixture: ComponentFixture<AttributeValueMappingComponent>;
  let confirmDialog = custom;

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule,TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),],
      declarations: [ AttributeValueMappingComponent ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttributeValueMappingComponent);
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
    const fixture = TestBed.createComponent(AttributeValueMappingComponent);
    const component = fixture.componentInstance;
    const expectedValues =  component.filterOptions;
    const actualValues = [];
    const options = ['Show All', 'Mapped', 'Not Mapped'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });

  it('should assign the selected filtered value', () => {
    let event = {itemData: "Mapped"}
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
            propertyValueGridData: [
              {
                id: 1,
                providedName: 'Stainless Steel',
                mappedTo: 'Steel',
                mapStatus: 'User Input',
              },
              {
                id: 2,
                providedName: 'Brass Steel',
                mappedTo: 'Brass',
                mapStatus: 'Suggested Map',
              },
              {
                id: 3,
                providedName: 'Stainless Steel 2',
                mappedTo: 'Steel 2',
                mapStatus: 'Suggested Map',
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
            propertyValueGridData: [
              {
                id: 1,
                providedName: 'Stainless Steel',
                mappedTo: null,
                mapStatus: 'User Input',
              },
              {
                id: 2,
                providedName: 'Brass Steel',
                mappedTo: 'Brass',
                mapStatus: 'Suggested Map',
              },
              {
                id: 3,
                providedName: 'Stainless Steel 2',
                mappedTo: null,
                mapStatus: 'Suggested Map',
              },
            ],
          },
        ],
      },
    ];
    cases.forEach(data=>{
      it('should enable/disable complete button', () => {
        component.propertyMappingValues = data.propertyValueData;
        spyOn(component, 'receiveMappedToColumn').and.callThrough();
        component.receiveMappedToColumn();
        expect(component.disabledCompleteFlag).toEqual(data.buttonFlag);
        expect(component.receiveMappedToColumn).toHaveBeenCalled();
      });
    });
  });

  describe('should change filtered text', () => {
    const cases = [{itemData: "Mapped"},{itemData: "Not Mapped"}, {itemData: "Show All"}]
    cases.forEach(data=>{
      it('should assign the selected text to filter', () => {
        fixture.detectChanges();
        spyOn(component, 'onItemClick').and.callThrough();
        component.onItemClick(data);
        expect(component.filteredValue).toEqual(data.itemData);
      });
    });
  });

  describe('canDeactivate Confirmation', () => {
    it('should close popup with confrimation Yes', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(true);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(true);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });

    it('should close popup with confrimation No', () => {
      const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
        return {
          show: () => {
            return Promise.resolve(false);
          },
        };
      }));
      fixture.detectChanges();
      component.canDeactivate();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
      expect(dialogButtons[1].onClick(null)).toBeTruthy();

      const showFunc = {
        show: (): Promise<boolean> => {
          return Promise.resolve(false);
        },
      };
      confirmSpy.and.returnValue(showFunc);
      expect(component.canDeactivate).toBeTruthy();
    });
  });
});
