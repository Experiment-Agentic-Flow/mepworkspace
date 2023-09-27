import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ViewOptionsComponent } from './view-options.component';
import { DxMenuModule, DxButtonModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { StateService } from '../../application-services/state.service';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('ViewOptionsComponent', () => {
  let component: ViewOptionsComponent;
  let fixture: ComponentFixture<ViewOptionsComponent>;

  const stateServiceStub = MockService(StateService, {
    isGridEdited$: EMPTY,
    setGridEdited: () => {}
  });
  
  const mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
    views$: EMPTY,
    selectedView$: EMPTY,
    showCreateViewDialog: () => {},
    saveMepGridView: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxMenuModule, DxButtonModule],
      declarations: [ViewOptionsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useValue: stateServiceStub },
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacadeStub },
        { provide: MepDialogService, useFactory: () => MockService(MepDialogService) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should set menuItemsShown to true', () => {
    component.onSubmenuShown();
    expect(component.menuItemsShown).toBeTrue();
  });
  it('should set menuItemsShown to false', () => {
    component.onSubmenuHidden();
    expect(component.menuItemsShown).toBeFalse();
  });

  it('on Save as option Click', () => {
    const mepGridViewsFacade = TestBed.inject(MepGridViewsFacade);
    const showCreateViewDialogSpy = spyOn(mepGridViewsFacade, 'showCreateViewDialog');

    component.onItemClick({ itemData: { id: component.optionsIds.saveAs } });

    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(true);
  });

  it('on discard changes option Click', () => {
    const stateServiceStub = TestBed.inject(StateService);
    const setGridEditedSpy = spyOn(stateServiceStub, 'setGridEdited');

    const dialogService: MepDialogService = TestBed.inject(MepDialogService);
    spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

    const discardChangesSpy = spyOn(component.discardViewChanges, 'emit');
    component.currentView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };

    component.onItemClick({ itemData: { id: component.optionsIds.discardChanges } });

    expect(setGridEditedSpy).toHaveBeenCalledWith(false);
    expect(discardChangesSpy).toHaveBeenCalled();
  });

  it("should set enable/disable save as flag accordingly on grid edit change",()=>{
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.isGridEdited$ = of(true);
    component.ngOnInit();
    expect(component.disableSaveAndDiscard).toBeFalsy();

    stateServiceStub.isGridEdited$ = of(false);
    component.ngOnInit();
    expect(component.disableSaveAndDiscard).toBeTruthy();
  });

  it('should assign selected view from grid view service and set current view', () => {
    const view: View = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
    const mepGridViewsFacade = TestBed.inject(MepGridViewsFacade);
    mepGridViewsFacade.selectedView$ = of(view);

    component.ngOnInit();
    expect(component.currentView).toBe(view);
  });

  it('on save changes option Click', () => {
    const saveViewChangesSpy = spyOn(component.saveViewChanges, 'emit');
    component.onItemClick({ itemData: { id: component.optionsIds.saveChanges } });

    expect(saveViewChangesSpy).toHaveBeenCalled();
  });
});
