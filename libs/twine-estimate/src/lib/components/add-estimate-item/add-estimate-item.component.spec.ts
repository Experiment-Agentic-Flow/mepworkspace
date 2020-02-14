import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddEstimateItemComponent } from './add-estimate-item.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { costLibrariesFacadeStub } from '../../../../../twine-libraries/src/lib/components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostLibraryService } from '../../../../../twine-persist/src/lib/costlibraries/services/costlibrary.service';

describe('AddEstimateItemComponent', () => {
  let component: AddEstimateItemComponent;
  let fixture: ComponentFixture<AddEstimateItemComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get deletedWbsType$() {
        return of([]);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getSelectedWbsTypes$() {
        return of(undefined);
      },
      clearSelectedWbsTypes() {},
      clearDeletedWbsType() {},
      loadAllSystemWbses() {},
      selectWbsTypes() {},
      deleteWbsType() {},
      updateWbsType() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init()
      ],
      declarations: [
        AddEstimateItemComponent,
        EstimateClItemRowComponent,
        TakeoffItemsComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent
      ],
      providers: [
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: () => systemWbsesFacadeStub
        },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddEstimateItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
