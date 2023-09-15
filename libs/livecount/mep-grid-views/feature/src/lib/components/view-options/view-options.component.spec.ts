import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ViewOptionsComponent } from './view-options.component';
import { DxMenuModule, DxButtonModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('ViewOptionsComponent', () => {
  let component: ViewOptionsComponent;
  let fixture: ComponentFixture<ViewOptionsComponent>;

  const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
    isGridEdited$: EMPTY,
  });

  const stateServiceStub = MockService(StateService, {
    showCreateViewDialog: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxMenuModule, DxButtonModule],
      declarations: [ViewOptionsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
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
  it('onItemClick', () => {
    const stateService = TestBed.inject(StateService);
    const showCreateViewDialogSpy = spyOn(stateService, 'showCreateViewDialog');

    component.onItemClick({ itemData: { id: component.optionsIds.saveAs } });

    expect(showCreateViewDialogSpy).toHaveBeenCalledWith(true);
  });

  it("should set enable/disable save as flag accordingly on grid edit change",()=>{
    const quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
    quantityTakeoffManagerFacade.isGridEdited$ = of(true);
    component.ngOnInit();
    expect(component.disableSaveAs).toBeFalsy();

    quantityTakeoffManagerFacade.isGridEdited$ = of(false);
    component.ngOnInit();
    expect(component.disableSaveAs).toBeTruthy();
  });
});
