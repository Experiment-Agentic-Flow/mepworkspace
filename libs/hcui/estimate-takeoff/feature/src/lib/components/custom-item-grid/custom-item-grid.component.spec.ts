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
        return {
          columnDefinitions: []
        };
      }
    };
    const stateService = { contentViewType$: EMPTY };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [CustomItemGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: CustomItemGridConfigFactory, useFactory: () => customItemGridConfigFactoryStub },
        { provide: StateService, useFactory: () => stateService }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = <any>{
      editing: {
        mode: 'cell'
      },
      scrolling: {
        showScrollbar: 'onHover'
      },
      remoteOperations: true,
      dataSource: <any> {}
    }
  
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should retrieve the grid configuration', () => {
    const stateservice = TestBed.inject(StateService);
    stateservice.contentViewType$ = of(ContentViewType.UK);
    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    const customItemGridConfigFactorySpy = spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(<any>{
      options: []
    });

    const fixture = TestBed.createComponent(CustomItemGridComponent);
    const component = fixture.componentInstance;
    component.dataSource = <any> {};

    component.gridOptions = <any>{
      editing: {
        mode: 'cell'
      },
      scrolling: {
        showScrollbar: 'onHover'
      },
      remoteOperations: true,
      dataSource: <any> {}
    }
  
    fixture.detectChanges();
    
    expect(customItemGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.UK);
  });
});
