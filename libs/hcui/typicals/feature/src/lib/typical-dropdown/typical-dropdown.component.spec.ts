import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalDropdownComponent } from './typical-dropdown.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';

describe('TypicalDropdownComponent', () => {
  let component: TypicalDropdownComponent;
  let fixture: ComponentFixture<TypicalDropdownComponent>;

  beforeEach(async () => {
    const typicalsServiceStub = {
      getDataSourceConfiguration() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        TypicalDropdownComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TypicalsService, useFactory: () => typicalsServiceStub },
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

  it('should close the dropdown when itemClick is called', () => {
    jest.spyOn(component.dropDownButton.instance, 'close');
    component.itemClick();
    expect(component.dropDownButton.instance.close).toHaveBeenCalled();
  });

  it('should call getDataSourceConfiguration when dropdownButtonClick is called', () => {
    const typicalService: TypicalsService = TestBed.inject(TypicalsService);
    const getDataSourceConfigurationSpy = jest.spyOn(typicalService, 'getDataSourceConfiguration');

    component.dropdownButtonClick();

    expect(getDataSourceConfigurationSpy).toHaveBeenCalled();
  });
});
