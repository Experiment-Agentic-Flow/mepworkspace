import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { of } from 'rxjs'
import { AssemblyType, ItemMeasureType} from '@hcworkspace/data-models/estimate-models'

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, { 
    takeoffCommitted: () => {}, 
    assemblyType$: of(AssemblyType.Length),
    assemblyCount$: of(0),
    assemblyLength$: of(0),
    assemblyItems$: of([])
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface) },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
 
  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.assembliesTakeoffFeature.takeoffPanel.takeoffAssembly');
  });

  it('onTakeoffCommitted should call assemblyTakeoffFacade.takeoffCommitted', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
    spyOn(assemblyFacade, 'takeoffCommitted');

    component.onTakeoffCommitted();
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalled();
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemAdded', () => {
    it('should add a length item to a count assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;
      component.assemblyType = AssemblyType.Count;

      component.onAssemblyItemAdded(<any>{itemId: "abc123", measureType: ItemMeasureType.Length});

      expect(component.isAssemblyItemSearchVisible).toBeFalse();
    });

    it('should add a Length item to a count assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;
      component.assemblyType = AssemblyType.Count;

      component.onAssemblyItemAdded(<any>{itemId: "abc123", measureType: "Length"});

      expect(component.isAssemblyItemSearchVisible).toBeFalse();
    });

    it('should add a Length item to a length assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;
      component.assemblyType = AssemblyType.Length;

      component.onAssemblyItemAdded(<any>{itemId: "abc123", measureType: "Length"});

      expect(component.isAssemblyItemSearchVisible).toBeFalse();
    });

    it('should add a count item to a length assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;
      component.assemblyType = AssemblyType.Length;

      component.onAssemblyItemAdded(<any>{itemId: "abc123", measureType: "Count"});

      expect(component.isAssemblyItemSearchVisible).toBeFalse();
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });
});
