import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrewrateComponent } from './crewrate.component';
import { MockComponent, MockService } from 'ng-mocks';
import { SwitchRateComponent } from '../switch-rate/switch-rate.component';
import { of } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { LaborPayloadModel, LaborRateType, LaborCrewItemModel } from '@hcworkspace/hcui/closeout/data-access';
import {
  DevextremeTestDoublesModule,
  DxiColumnTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { By } from '@angular/platform-browser';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('CrewrateComponent', () => {
  let component: CrewrateComponent;
  let fixture: ComponentFixture<CrewrateComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  let dummyPayload: LaborPayloadModel ;

  const featureToggleData = {
    TruEst_UKLicense: true,
  } as FeatureToggleData;

  const stateServiceStub = {
    get featureFlagData$() {
      return of(featureToggleData);
    },
  } as CloseoutStateService;

  beforeEach(async () => {
    dummyPayload = {
      id: 'a',
      estimateId: '',
      rateType: 0,
      crewItemList: [],
      indirectLaborCrewItemList: [],
      blended: { cost: 0, fringe: 0, burden: 0, total: 0 },
      crewCostPerHour: 0,
      directLaborTotalHours: 0,
      directLaborCostTotal: 0,
      indirectLaborCostTotal: 0,
      indirectLaborHoursTotal: 0,
  
      totalHours: 0,
      laborCostTotal: 0,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false,
    };
  
    closeoutFacadeStub = MockService(CloseoutFacade);
    closeoutFacadeStub.labor$ = of(dummyPayload);

    await TestBed.configureTestingModule({
      declarations: [CrewrateComponent, MockComponent(SwitchRateComponent)],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacadeStub },
        { provide: CloseoutStateService, useFactory: () => stateServiceStub },
      ],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CrewrateComponent);
    component = fixture.componentInstance;
    component.getValidValue = () => 42;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update correct field when datasource is updated', () => {    
    const dummyCrewList: LaborCrewItemModel = {
      id: '1',
      description: '',
      quantity: 0,
      cost: 0,
      burden: 0,
      fringe: 0,
      total: 0,
      delete: false,
    };

    dummyPayload.crewItemList = [dummyCrewList];
    component.updatedLaborPayload = dummyPayload;                
    spyOn(component.saveLabor, 'emit');

    component.dataSource.store().update('1', { description: 'newDescription' });
    expect(dummyPayload.crewItemList[0].description).toEqual('newDescription');

    component.dataSource.store().update('1', { quantity: 27 });
    expect(dummyPayload.crewItemList[0].quantity).toEqual(27);

    component.dataSource.store().update('1', { cost: 65 });
    expect(dummyPayload.crewItemList[0].cost).toEqual(65);

    component.dataSource.store().update('1', { burden: 17 });
    expect(dummyPayload.crewItemList[0].burden).toEqual(17);

    component.dataSource.store().update('1', { fringe: 1.9 });
    expect(dummyPayload.crewItemList[0].fringe).toEqual(1.9);

    expect(component.updatedLaborPayload.rateType).toEqual(LaborRateType.Crew);
    expect(component.saveLabor.emit).toHaveBeenCalledTimes(5);
  });

  describe('onCellPrepared', () => {
    it('should change cell background with onCellPrepared call', () => {
      const fakeEl = {
        rowType: 'data',
        column: { dataField: 'total' },
        cellElement: { bgColor: '#000000' },
      };

      component.onCellPrepared(fakeEl);
      expect(fakeEl.cellElement.bgColor).toEqual('#f7f8fa');
    });

    it('should not change cell background with onCellPrepared call', () => {
      const fakeEl = {
        rowType: 'data',
        column: { dataField: 'fringe' },
        cellElement: { bgColor: '#000000' },
      };

      component.onCellPrepared(fakeEl);
      expect(fakeEl.cellElement.bgColor).toEqual('#000000');
    });
  });

  it('should add function to element with onEditorPreparing call', () => {
    const fakeEl = {
      parentType: 'dataRow',
      editorOptions: { onFocusIn: null },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeTruthy();
  });

  it('should not add function to element with onEditorPreparing call', () => {
    const fakeEl = {
      parentType: 'invalid',
      editorOptions: { onFocusIn: null },
    };

    component.onEditorPreparing(fakeEl);
    expect(fakeEl.editorOptions.onFocusIn).toBeFalsy();
  });

  it('should select element onEditorPreparing', () => {
    const mockParentEl = document.createElement('div');
    const mockEl = document.createElement('input');
    mockEl.className = 'dx-texteditor-input';
    mockEl.value = 'testword';
    mockParentEl.appendChild(mockEl);

    const fakeEl = {
      parentType: 'dataRow',
      editorOptions: { onFocusIn: (args: any) => {} },
    };

    component.onEditorPreparing(fakeEl);
    fakeEl.editorOptions.onFocusIn({ element: mockParentEl });
    expect(mockEl.selectionStart).toEqual(0);
    expect(mockEl.selectionEnd).toEqual(8);
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode: 14, // Random number not 46 (46 is delete)
        preventDefault: function () {},
      },
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  describe('check columns', () => {
    describe('UK License', () => {
      it('shoud check no. of visible columns', () => {
        const columns = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .filter((c) => c.visible !== false);

        expect(columns.length).toEqual(4);
      });

      it('should hide "Burden" column', () => {
        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'burden');

        expect(column.visible).toBeFalsy();
      });

      it('should hide "Fringe" column', () => {
        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'fringe');

        expect(column.visible).toBeFalsy();
      });

      it('should hide "Total" column', () => {
        const column = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .find((c) => c.dataField === 'total');

        expect(column.visible).toBeFalsy();
      });
    });

    describe('US License', () => {
      it('should check no. of visible columns', () => {
        const closeoutStateService = TestBed.inject(CloseoutStateService);
        spyOnProperty(closeoutStateService, 'featureFlagData$').and.returnValue(
          of({ TruEst_UKLicense: false } as FeatureToggleData)
        );

        fixture = TestBed.createComponent(CrewrateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const columns = fixture.debugElement
          .queryAll(By.directive(DxiColumnTestDoubleComponent))
          .map((c) => c.injector.get(DxiColumnTestDoubleComponent))
          .filter((c) => c.visible !== false);

        expect(columns.length).toEqual(7);
      });
    });
  });

  it('ensureValidCost() should call getValidValue() and set cost', () => {
    // Arrange
    const newValue = 42;
    const mockData = { cost: -1 };
    const validSpy = spyOn(component, 'getValidValue').and.callThrough();

    // Act
    component.ensureValidCost(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.cost).toEqual(newValue);
  });

  it('ensureValidBurden() should call getValidValue() and set burden', () => {
    // Arrange
    const newValue = 42;
    const mockData = { burden: -1 };
    const validSpy = spyOn(component, 'getValidValue').and.callThrough();

    // Act
    component.ensureValidBurden(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.burden).toEqual(newValue);
  });

  it('ensureValidFringe() should call getValidValue() and set fringe', () => {
    // Arrange
    const newValue = 42;
    const mockData = { fringe: -1 };
    const validSpy = spyOn(component, 'getValidValue').and.callThrough();

    // Act
    component.ensureValidFringe(mockData, newValue);
    fixture.detectChanges();

    // Assert
    expect(validSpy).toHaveBeenCalledWith(newValue);
    expect(mockData.fringe).toEqual(newValue);
  });

  it('addLabor() should add a new item in crewItemList', () => {
    // Arrange
    const expectedNumberOfItems = dummyPayload.crewItemList.length + 1;
    spyOn(component.saveLabor, 'emit');

    // Act
    component.addLabor();
    fixture.detectChanges();

    // Assert
    expect(component.updatedLaborPayload.crewItemList.length).toEqual(expectedNumberOfItems);
    expect(component.updatedLaborPayload.crewItemList[0].description).toEqual('--');
    expect(component.saveLabor.emit).toHaveBeenCalledOnceWith(component.updatedLaborPayload);
  });

  describe('deleteDirectLabor()', () => {
    it('should remove item from crewItemList and save the changes', () => {
      // Arrange
      const laborCrewItemModel: LaborCrewItemModel = {
        id: '1',
        description: '',
        quantity: 0,
        cost: 0,
        burden: 0,
        fringe: 0,
        total: 0,
        delete: false,
      };

      const laborPayloadModel: LaborPayloadModel = {
        id: 'a',
        estimateId: '',
        rateType: 0,
        crewItemList: [],
        indirectLaborCrewItemList: [],
        blended: { cost: 0, fringe: 0, burden: 0, total: 0 },
        crewCostPerHour: 0,
        directLaborTotalHours: 0,
        directLaborCostTotal: 0,
        indirectLaborCostTotal: 0,
        indirectLaborHoursTotal: 0,
    
        totalHours: 0,
        laborCostTotal: 0,
        directStarted: false,
        indirectStarted: false,
        breakdownStarted: false,
      };
    
      laborPayloadModel.crewItemList = [laborCrewItemModel];

      component.updatedLaborPayload = laborPayloadModel
      fixture.detectChanges();

      const item = laborPayloadModel.crewItemList[0];
      const expectedNumberOfItems = laborPayloadModel.crewItemList.length - 1;
      spyOn(component.saveLabor, 'emit');

      // Act
      component.deleteDirectLabor({ row: { key: item.id } });
      fixture.detectChanges();

      // Assert
      expect(component.updatedLaborPayload.crewItemList.length).toEqual(expectedNumberOfItems);
      expect(component.saveLabor.emit).toHaveBeenCalledOnceWith(component.updatedLaborPayload);
    });
  });
});
