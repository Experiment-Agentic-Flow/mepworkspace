import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { PopupRoutingComponent } from './popup-routing.component';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { ActivatedRoute } from '@angular/router';
const initialState = {
  toolItemGroups: [],
};
describe('PopupRoutingComponent', () => {
  let component: PopupRoutingComponent;
  let fixture: ComponentFixture<PopupRoutingComponent>;
  let store: Store<ToolBeltState>;
  let activatedRouteStub = {
    snapshot: {
      paramMap: {
        get: (): string => 'create-system-dialog',
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PopupRoutingComponent],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });
  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(PopupRoutingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('show Popup should dispatch ShowSysquePopupAction', () => {
    jest.spyOn(component, 'showSysquePopup');
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(component.showSysquePopup).toHaveBeenCalledWith('create-system-dialog');
    expect(store.dispatch).toHaveBeenCalled();
  });
});
