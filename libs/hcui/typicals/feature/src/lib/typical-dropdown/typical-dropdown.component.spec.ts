import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalDropdownComponent } from './typical-dropdown.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { MockComponent, MockModule } from 'ng-mocks';
import { DevExtremeModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { TypicalDropdownComponent } from './typical-dropdown.component';
validateDevExtremeLicense();

describe('TypicalDropdownComponent', () => {
  let component: TypicalDropdownComponent;
  let fixture: ComponentFixture<TypicalDropdownComponent>;
  let typicalsServiceMock: Partial<TypicalsService>;

  beforeEach(async () => {
    typicalsServiceMock = {
      getDataSourceConfiguration: jest.fn(),
    };

    const typicalsApiMock = {
      addItemsToTypical: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [TypicalDropdownComponent],
      providers: [
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
        { provide: TypicalsFacade, useFactory: () => typicalsFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TypicalDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit createNewTypical and close dropdown when openTypicalsMenu is called', () => {
    jest.spyOn(component.createNewTypical, 'emit');
    jest.spyOn(component.dropDownButton.instance, 'close');
    component.openTypicalsMenu();

    expect(component.createNewTypical.emit).toHaveBeenCalled();
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

  it('should call addItemsToTypical and close dropdown when onItemClick is called', () => {
    const typicalsApiMock = TestBed.inject(TypicalsApi) as jest.Mocked<TypicalsApi>;
    typicalsApiMock.addItemsToTypical = jest.fn();
    jest.spyOn(component.dropDownButton.instance, 'close');

    component.itemIdsToAdd = ['itemId1', 'itemId2'];

    component.onItemClick(123);

    expect(typicalsApiMock.addItemsToTypical).toHaveBeenCalledWith('123', ['itemId1', 'itemId2']);
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

  it('should initialize existingTypicalItems with data source configuration on dropdownButtonClick', () => {
    const typicalsServiceMock = TestBed.inject(TypicalsService) as jest.Mocked<TypicalsService>;
    const mockConfiguredDataSource = { load: jest.fn() } as any;
    typicalsServiceMock.getDataSourceConfiguration = jest.fn().mockReturnValue(mockConfiguredDataSource);

    component.dropdownButtonClick();

    expect(typicalsServiceMock.getDataSourceConfiguration).toHaveBeenCalledWith(undefined);
    expect(component.existingTypicalItems).toBe(mockConfiguredDataSource);
  });
});
