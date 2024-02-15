import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { GridOptionsPopupComponent } from './grid-options-popup.component';
import { DataType, FieldFormat, FieldFormatMode } from "@hcworkspace/ecui/utils-common";
import { HttpClientModule } from '@angular/common/http';
import { UiCommonModule, ViewColumnInfo, ViewInfoKeys, ColumnInfoOperations } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe(GridOptionsPopupComponent.name, () => {
  let component: GridOptionsPopupComponent;
  let fixture: ComponentFixture<GridOptionsPopupComponent>;

  beforeEach(async() => {
    // const appSettingsFacadeStub = <any>{
    //   get userAppData$() {
    //     return of({ value: { settings: { Views: new ViewSettingsDto() } } });
    //   },
    //   saveUserAppSettings: () => {}
    // };

    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, UiCommonModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        HttpClientModule
      ],
      declarations:[GridOptionsPopupComponent],
      providers: []
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GridOptionsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});