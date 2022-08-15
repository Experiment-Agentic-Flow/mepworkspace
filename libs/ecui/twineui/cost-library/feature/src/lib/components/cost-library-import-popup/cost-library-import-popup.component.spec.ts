import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CostLibraryImportPopupComponent } from './cost-library-import-popup.component';
import { DataType, FieldFormat, FieldFormatMode } from "@hcworkspace/ecui/utils-common";
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { UiCommonModule, ViewColumnInfo, ViewInfoKeys, ColumnInfoOperations } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe(CostLibraryImportPopupComponent.name, () => {
  let component: CostLibraryImportPopupComponent;
  let fixture: ComponentFixture<CostLibraryImportPopupComponent>;

  beforeEach(waitForAsync(() => {
    // const appSettingsFacadeStub = <any>{
    //   get userAppData$() {
    //     return of({ value: { settings: { Views: new ViewSettingsDto() } } });
    //   },
    //   saveUserAppSettings: () => {}
    // };

    TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
      declarations:[CostLibraryImportPopupComponent],
      providers: [
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryImportPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});