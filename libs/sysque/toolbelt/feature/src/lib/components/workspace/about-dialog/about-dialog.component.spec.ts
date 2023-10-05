import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AboutDialogComponent } from './about-dialog.component';
import { DxButtonModule, DxPopupComponent } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { SysQuePopupComponent } from '../../../../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { SysQueSharedUiModule } from '../../../../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { toolGroupsData } from '../../../../../../data-access/src/lib/domain/data/tool-items.data';
import { ToolBeltState } from '../../../+state/tool-belt.reducer';
import { AboutInfo } from '../../../models/about-info';

describe('AboutDialogComponent', () => {
  let component: AboutDialogComponent;
  let fixture: ComponentFixture<AboutDialogComponent>;
  let actions$: Observable<any>;
  let store: Store<ToolBeltState>;

  const initialState = {
    toolItemGroups: toolGroupsData,
    accordionGroups:[],
    hangerSpecifications:[],
    systemDef:[],
    sysquePopup: undefined,
  
  };
  beforeEach(async () => {
    
    await TestBed.configureTestingModule({
      declarations: [AboutDialogComponent, SysQuePopupComponent, DxPopupComponent],
      imports :[DxButtonModule, SysQueSharedUiModule ],
      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });


    beforeEach(() => {
      store = TestBed.inject(Store);
      fixture = TestBed.createComponent(AboutDialogComponent);
      component = fixture.componentInstance;
      component.data = new AboutInfo();
      component.data.companyName = "test"
      component.data.copyrights = "test"
      component.data.useremail = "test"
      component.data.version = "test"
      fixture.detectChanges();
    });
 


  it('should create', () => {
    expect(component).toBeTruthy();
  });



  it('should close window', () => {
    component.closeWindow();
      expect(component.visible).toBeFalsy();
  });
});
