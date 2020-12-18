import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { TakeoffGridConfigFactory } from '../common/takeoff-grid-config-factory';
import { TakeoffGridNaElectricalComponent } from './takeoff-grid-na-electrical.component';

describe('TakeoffGridNaElectricalComponent', () => {
  let component: TakeoffGridNaElectricalComponent;
  let fixture: ComponentFixture<TakeoffGridNaElectricalComponent>;

  beforeEach(async(() => {
    const takeoffGridConfigFactoryStub = <any>{
      getGridOptions() {
        return {
          columnDefinitions: []
        };
      }
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [TakeoffGridNaElectricalComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: TakeoffGridConfigFactory, useFactory: () => takeoffGridConfigFactoryStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffGridNaElectricalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should retrieve the grid configuration', () => {
    const takeoffGridConfigFactory: TakeoffGridConfigFactory = TestBed.inject(TakeoffGridConfigFactory);
    const takeoffGridConfigFactorySpy = spyOn(takeoffGridConfigFactory, 'getGridOptions').and.returnValue(<any>{
      options: []
    });

    fixture = TestBed.createComponent(TakeoffGridNaElectricalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(takeoffGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.NAElectrical);
  });

  it('should check the currency symbol', () => {
    fixture = TestBed.createComponent(TakeoffGridNaElectricalComponent);
    component = fixture.componentInstance;
    component.currencySymbol = '$';
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.currencySymbol).toEqual('$');
  });
});
