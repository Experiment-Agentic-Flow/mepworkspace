import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemlevelTablesComponent } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from '../../common/twine-common.module';
import { TestHelper } from '../../../test/TestHelper';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { FormsModule } from '@angular/forms';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { SnackbarService } from '../../common/snackbar/SnackbarService';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

export const systemWbsesFacadeStub = <any>{
  get allSystemWbses$() {
    return of([]);
  },
  get deletedWbsType$() {
    return of([]);
  },
  clearSelectedWbsTypes() { },
  clearDeletedWbsType() { },
  loadAllSystemWbses() { }
};
describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SystemlevelTablesComponent],
      imports: [
        RouterTestingModule,
        MatIconModule,
        TwineCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [{ provide: Store }, { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub }, { provide: CostLibraryService }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required section UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    let elementBsDropdown = helper.getElementById('new-library-text-button');
    expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    /*
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[2].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[3].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[4].text);
    */
   // TODO: Expectation
  //  expect(elementBsDropdown.textContent).toContain(component.getElementText('libraries.systemLevelTables.newTable'));

    let sectionTitle = helper.getElementById('system-level-tables');
    expect(sectionTitle.textContent).toBeTruthy();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['grid-icon-button']);
  });
});
