import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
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
        { provide: TypicalsService, useValue: typicalsServiceMock },
        { provide: TypicalsApi, useValue: typicalsApiMock },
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

  it('should call onTypicalSelected and close dropdown when onItemClick is called', () => {
    jest.spyOn(component as any, 'onTypicalSelected');
    jest
      .spyOn(component as any, 'handleItemClick')
      .mockReturnValue({ typicalId: '1', itemIds: ['itemId1', 'itemId2'] });
    jest.spyOn(component.dropDownButton.instance, 'close');
    const event = { itemData: { id: 1 } };
    component.itemIdsToAdd = ['itemId1', 'itemId2'];

    component.onItemClick(event);

    expect((component as any).onTypicalSelected).toHaveBeenCalledWith('1', ['itemId1', 'itemId2']);
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

   it('should load typicals on dropdownButtonClick', () => {
    jest.spyOn(component as any, 'loadTypicals');

    component.dropdownButtonClick();

    expect((component as any).loadTypicals).toHaveBeenCalled();
  });
});
