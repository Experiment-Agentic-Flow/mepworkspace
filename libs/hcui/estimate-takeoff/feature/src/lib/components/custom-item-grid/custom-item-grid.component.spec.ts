import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomItemGridComponent } from './custom-item-grid.component';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { CustomItemGridConfigFactory } from './configuration/custom-item-grid-config-factory';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

describe('CustomItemGridComponent', () => {
  let component: CustomItemGridComponent;
  let fixture: ComponentFixture<CustomItemGridComponent>;

  beforeEach(async(() => {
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
    const customItemGridConfigFactory: CustomItemGridConfigFactory = TestBed.inject(CustomItemGridConfigFactory);
    const customItemGridConfigFactorySpy = spyOn(customItemGridConfigFactory, 'getGridOptions').and.returnValue(<any>{
      options: []
    });

    fixture = TestBed.createComponent(CustomItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(customItemGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.UK);
  });
});
