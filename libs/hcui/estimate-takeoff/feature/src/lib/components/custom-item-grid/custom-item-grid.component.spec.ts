import { TestBed } from '@angular/core/testing';
import { CustomItemGridComponent } from './custom-item-grid.component';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('CustomItemGridComponent', () => {
  beforeEach(() => {
    const customItemGridConfigFactoryStub = <any>{
      getGridOptions() {
        return <any>{ editing: {}, scrolling: {}, dataSource: <any>{} };
      },
    };
    const stateService = { contentViewType$: EMPTY };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CustomItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: CustomItemGridConfigFactory, useFactory: () => customItemGridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{};
    component.dataSource = <any>{};

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the grid configuration from CustomItemGridConfigFactory and set the options', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);

    const gridOptions = <any>{
      editing: {},
      scrolling: {},
      dataSource: <any>{},
    };

    const customItemGridConfigFactorySpy = spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(
      gridOptions
    );

    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any>{};
    fixture.detectChanges();

    expect(customItemGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.UK);

    const expectedGridOptions = <any>{
      editing: {
        mode: 'cell',
      },
      scrolling: {
        showScrollbar: 'onHover',
      },
      remoteOperations: true,
      dataSource: <any>{},
    };

    expect(component.gridOptions).toEqual(expectedGridOptions);
  });
});
