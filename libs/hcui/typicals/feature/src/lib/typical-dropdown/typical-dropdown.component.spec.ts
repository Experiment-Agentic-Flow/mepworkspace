import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalDropdownComponent } from './typical-dropdown.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { MockComponent, MockModule } from 'ng-mocks';
import { DevExtremeModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

describe('TypicalDropdownComponent', () => {
  let component: TypicalDropdownComponent;
  let fixture: ComponentFixture<TypicalDropdownComponent>;

  beforeEach(async () => {
    const typicalsServiceStub = {
      getDataSourceConfiguration() {},
    };

    const typicalsFacadeStub = {
      addItemsToTypical() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        MockComponent(TypicalDropdownComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DevExtremeModule),
      ],
      providers: [
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: TypicalsFacade, useFactory: () => typicalsFacadeStub },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit isCreateNewTypical and close the dropdown when openTypicalsMenu is called', () => {
    jest.spyOn(component.isCreateNewTypical, 'emit');
    jest.spyOn(component.dropDownButton.instance, 'close');
    component.openTypicalsMenu();
    expect(component.isCreateNewTypical.emit).toHaveBeenCalledWith(true);
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

  it('should call the addItemsToTypical method and close the dropdown when itemClick is called', () => {
    jest.spyOn(component.dropDownButton.instance, 'close');
    const event = { itemData: { id: 1 } };
    const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
    const addItemsToTypicalSpy  = jest.spyOn(typicalsFacade, 'addItemsToTypical');
    const expectedSelectedItemIds = ['itemId1', 'itemId2'];
    component.itemIdsToAdd = expectedSelectedItemIds;

    const typicalsService: TypicalsService = TestBed.inject(TypicalsService);
    typicalsService.selectedEstimateId = 'estimate123';

    component.itemClick(event);

    expect(addItemsToTypicalSpy).toHaveBeenCalledWith('1', expectedSelectedItemIds, 'estimate123');
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

  it('should call getDataSourceConfiguration when dropdownButtonClick is called', () => {
    const typicalService: TypicalsService = TestBed.inject(TypicalsService);
    const getDataSourceConfigurationSpy = jest.spyOn(typicalService, 'getDataSourceConfiguration');

    component.dropdownButtonClick();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalled();
  });
});
