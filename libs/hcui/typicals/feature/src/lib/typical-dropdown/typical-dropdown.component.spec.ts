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

  it('should emit isCreateNewTypical when openTypicalsMenu is called', () => {
    jest.spyOn(component.isCreateNewTypical, 'emit');
    component.openTypicalsMenu();
    expect(component.isCreateNewTypical.emit).toHaveBeenCalledWith(true);
  });
});
