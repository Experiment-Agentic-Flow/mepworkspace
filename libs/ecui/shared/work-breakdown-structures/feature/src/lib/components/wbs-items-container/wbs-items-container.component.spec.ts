import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import {
  BsConfirmModalComponent,
  BsSimpleModalComponent,
  MoreMenuComponent,
  PrimaryButtonComponent,
  TextInputComponent,
  TextInputErrorComponent,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { WorkBreakdownStructuresConfig } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EditingWbsRow } from '../../editing-wbs-row';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsItemsContainerComponent } from './wbs-items-container.component';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('WbsItemsContainerComponent', () => {
  let component: WbsItemsContainerComponent;
  let fixture: ComponentFixture<WbsItemsContainerComponent>;
  let wbsHierarchy: WbsHierarchy;

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    wbsHierarchy = WbsHierarchy.createSimpleHierarchy('wh1');

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent,
        MockComponent(MoreMenuComponent),
        TextInputComponent,
        TextInputErrorComponent,
        BsSimpleModalComponent,
        BsConfirmModalComponent,
        PrimaryButtonComponent,
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } },
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/wbs' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemsContainerComponent);
    component = fixture.componentInstance;
    component.wbsItemRow = new EditingWbsRow(wbsHierarchy.wbsTypes[0].wbsItems[0]);
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();

      // else part for code coverage
      component.wbsItemRow = null;
    });
  });

  describe('wbsDelete output', () => {
    it('should emit showLoader true when deleteAlert is called with showLoader true', () => {
      jest.spyOn(component.wbsDelete, 'emit');
      component.deleteAlert({ showLoader: true });
      expect(component.wbsDelete.emit).toHaveBeenCalledTimes(1);
      expect(component.wbsDelete.emit).toHaveBeenCalledWith({ showLoader: true });
    });

    it('should emit showLoader false when deleteAlert is called with showLoader false', () => {
      jest.spyOn(component.wbsDelete, 'emit');
      component.deleteAlert({ showLoader: false });
      expect(component.wbsDelete.emit).toHaveBeenCalledTimes(1);
      expect(component.wbsDelete.emit).toHaveBeenCalledWith({ showLoader: false });
    });
  });
});
