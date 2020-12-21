import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomItemGridComponent } from './custom-item-grid.component';
import { By } from '@angular/platform-browser';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { TakeoffGridConfigFactory } from './configuration/takeoff-grid-config-factory';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('CustomItemGridComponent', () => {
  let component: CustomItemGridComponent;
  let fixture: ComponentFixture<CustomItemGridComponent>;

  beforeEach(async(() => {
    const takeoffGridConfigFactoryStub = <any>{
      getGridOptions() {
        return {
          columnDefinitions: []
        };
      }
    };
    const stateService = { contentViewType$: EMPTY, currencySymbol$: EMPTY };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CustomItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffGridConfigFactory, useFactory: () => takeoffGridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should retrieve the grid configuration', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    stateservice.currencySymbol$ = of('$');
    const takeoffGridConfigFactory: TakeoffGridConfigFactory = TestBed.inject(TakeoffGridConfigFactory);
    const takeoffGridConfigFactorySpy = spyOn(takeoffGridConfigFactory, 'getGridOptions').and.returnValue(<any>{
      options: []
    });

    fixture = TestBed.createComponent(CustomItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(takeoffGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.UK);
  });

  it('should check the currency symbol', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.Swiss);
    stateservice.currencySymbol$ = of('CHF');

    fixture = TestBed.createComponent(CustomItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
    expect(mepGrid.gridOptions.currencySymbol).toEqual('CHF');
  });
});
