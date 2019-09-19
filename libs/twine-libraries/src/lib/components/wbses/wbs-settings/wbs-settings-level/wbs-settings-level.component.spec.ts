import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsSettingsLevelComponent } from './wbs-settings-level.component';
import { TwineCommonModule } from 'libs/twine-libraries/src/lib/common/twine-common.module';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule, Store } from '@ngrx/store';
import { WbsSettingsComponent } from '../wbs-settings.component';
import { WbsComponent } from 'libs/twine-libraries/src/lib/containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../../wbs-items-container/wbs-items-container.component';
import { WbsItemsFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';


xdescribe('WbsSettingsLevelComponent', () => {
  let component: WbsSettingsLevelComponent;
  let fixture: ComponentFixture<WbsSettingsLevelComponent>;

  beforeEach(async(() => {

    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      loadAllSystemWbses(){} 
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },

      loadAll() {}
    };

    TestBed.configureTestingModule({
      imports: [TwineCommonModule,RouterTestingModule,FormsModule,HttpClientTestingModule,StoreModule.forRoot({})],
      declarations: [ WbsSettingsLevelComponent,WbsSettingsComponent,WbsComponent,WbsItemRowComponent,WbsItemsContainerComponent ],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsLevelComponent);
    component = fixture.componentInstance;
    // component.hierarchyLevel = new WbsTypeVM();
    // component.hierarchyName.value = "Test";
   
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
