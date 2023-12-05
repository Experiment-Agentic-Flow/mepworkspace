import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { SystemPanelFrameComponent } from './system-panel-frame.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { getCategoryListAction, getFittingsListAction, sendPopupRoutingAction } from '../../+state/toolbelt.actions';
import { GlobalConstants } from '../../constants/global-constants';
import { selectCategories, selectFittings } from '../../+state/tool-belt.selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { NgZone } from '@angular/core';

describe('SystemPanelFrameComponent', () => {
  let component: SystemPanelFrameComponent;
  let fixture: ComponentFixture<SystemPanelFrameComponent>;
  let store: MockStore;
  const localStorageService = <LocalStorageService>{};
  localStorageService.getStorage = jest.fn().mockReturnValue({ selectedSystem: 'test' });
  localStorageService.updateStorage = jest.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [ SystemPanelFrameComponent ],
      providers: [
        provideMockStore(),
        { provide: LocalStorageService, useValue: localStorageService}
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemPanelFrameComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    fixture.detectChanges();
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select');
  });

  it('should create', () => {
    const ngZone = TestBed.inject(NgZone);

    expect(component).toBeTruthy();
  });

  it('should handle value changes', () => {
    component.isPanelSystem = true;
    component.showAddFittingBtn = false;
    component.menuItems = [
      { disabled: false },
      { disabled: true },
      { disabled: true },
    ];
    component.onValueChanged({ value: 'test' });
    expect(component.isPanelSystem).toBe(false);
    expect(component.showAddFittingBtn).toBe(true);
    expect(component.system).toBe('test');
    expect(component.menuItems[1].disabled).toBe(false);
    expect(component.menuItems[2].disabled).toBe(false);
    expect(store.dispatch).toHaveBeenCalledWith(getCategoryListAction({ systemName: "test" }));
    expect(store.select).toHaveBeenCalledWith(selectCategories);
  });

  it('should handle category changes', () => {
    const event = { value: 'test' };
    component.system = 'system';

    component.onCategoryChanged(event);

    expect(store.dispatch).toHaveBeenCalledWith(getFittingsListAction({ systemName: 'system', category: 'test' }));

    expect(store.select).toHaveBeenCalledWith(selectFittings);
  });

  it('should dispatch create system action when Create System is selected', () => {
    let width: any = 493;
    let height: any = 295;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Create System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.CREATE_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });

  it('should dispatch rename system action when Rename System is selected', () => {
    let width: any = 493;
    let height: any = 301;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Rename System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.RENAME_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });

  it('should dispatch remove system action when Remove System is selected', () => {
    let width: any = 493;
    let height: any = 237;
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    component.handleContextMenuItem('Remove System');
    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route: GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG, width: width, height: height }));
  });
});