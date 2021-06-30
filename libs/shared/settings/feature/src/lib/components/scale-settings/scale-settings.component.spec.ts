import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxDataGridModule } from 'devextreme-angular';
import {Observable} from 'rxjs';
import {of} from 'rxjs/internal/observable/of';
import { StateService } from '../../application-services/state.service';

import { ScaleSettingsComponent } from './scale-settings.component';

describe('ScaleSettingsComponent', () => {
  let component: ScaleSettingsComponent;
  let fixture: ComponentFixture<ScaleSettingsComponent>;

  const stateServiceStub = {
    allCategories$: of(),
    userAppData$: of(),
    userAppDataLoaded$: of(),
    isScalesLoading$: of(),
    scales$: of(),
    loadUserAppSettings() {},
    saveUserAppSettings(UserSettings) {},
    loadScales(){},
  };


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports:[DxDataGridModule],
      declarations: [ ScaleSettingsComponent ],
      providers:[
        { provide: StateService, useFactory: () => stateServiceStub}
      ]

    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ScaleSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should assign observables from the state service on ngOnInit()', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isScalesLoading$ = of(false);
    stateService.scales$ = of([{name: 'scale1', screenLength: '1'},{name: 'scale2', screenLength: '1'}])
    stateService.allCategories$ = of(['cat1', 'cat2']);
    spyOn(stateService, 'loadScales');
    component.ngOnInit();
    fixture.detectChanges();


    expect(component.allCategories$).toEqual(stateService.allCategories$);
    expect(component.isScalesLoading$).toEqual(stateService.isScalesLoading$);
    expect(component.scales$).toEqual(stateService.scales$);
    expect(stateService.loadScales).toHaveBeenCalled();
  });

  it('onScaleCategoryTypeChanged should clear the data grid filter if selected category is All', () => {
    component.selectedCategory = 'All';
    spyOn(component.dataGrid.instance, 'clearFilter');
    component.onScaleCategoryTypeChanged('All');
    fixture.detectChanges();
    expect(component.dataGrid.instance.clearFilter).toHaveBeenCalled();
  });

  it('onScaleCategoryTypeChanged should set the data grid filter if selected category is not All', () => {
    component.selectedCategory = 'All';
    spyOn(component.dataGrid.instance, 'filter');
    component.onScaleCategoryTypeChanged('Metric');
    fixture.detectChanges();
    expect(component.dataGrid.instance.filter).toHaveBeenCalled();
  });

});
