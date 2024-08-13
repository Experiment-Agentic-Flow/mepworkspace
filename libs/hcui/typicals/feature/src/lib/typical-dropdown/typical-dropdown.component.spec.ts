import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalDropdownComponent } from './typical-dropdown.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TypicalDropdownComponent', () => {
  let component: TypicalDropdownComponent;
  let fixture: ComponentFixture<TypicalDropdownComponent>;

  beforeEach(async () => {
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
      ]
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
});
