import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { SystemwbsesFacade, CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access'
import { WbsItemsContainerComponent } from './wbs-items-container.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsItemsFacade } from '../../../../../data-access/src/lib/+state/wbs-items.facade';
import { WorkBreakdownStructuresConfig } from '../../../../../data-access/src/lib/config/work-breakdown-structures.config';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { BsConfirmModalComponent, BsSimpleModalComponent, MoreMenuComponent, PrimaryButtonComponent, TextInputComponent, TextInputErrorComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { WbsServiceStub } from '../../../../../data-access/src/lib/services/wbs.service.spec';
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";

const config: EstimatesConfig = <any>{ estimateURI: 'https://dev-estimateTest' };

describe('WbsItemsContainerComponent', () => {
  let component: WbsItemsContainerComponent;
  let fixture: ComponentFixture<WbsItemsContainerComponent>;

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    }
  };  

  beforeEach(async(() => {
    const wbsItemsFacadeStub = <any>{
      get getCreated$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      clearCreatedWbsItem: () => {},
      clearUpdatedWbsItem: () => {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent, 
        MockComponent(MoreMenuComponent),
        TextInputComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        WbsServiceStub.provide(),
        { provide: SystemwbsesFacade },
        { provide: TwinePersistConfigService, useValue: { } },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/wbs' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },        
        { provide: EstimatesConfig, useFactory: () => config }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemsContainerComponent);
    component = fixture.componentInstance;
    component.setLevel = new EditingWbsRow();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    // else part for code coverage
    component.setLevel = null;
  });

  it('should emit loader status for checking wbs in use', () => {
    spyOn(component.wbsDelete, 'emit');
    component.deleteAlert({ showLoader: true });
    expect(component.wbsDelete.emit).toHaveBeenCalled();
  });
});
