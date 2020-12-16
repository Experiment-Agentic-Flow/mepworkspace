import { TakeoffGridSwissComponent } from './takeoff-grid-swiss.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentViewType, MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent } from 'ng-mocks';
import { TakeoffGridConfigFactory } from '../common/takeoff-grid-config-factory';

describe('TakeoffGridSwissComponent', () => {
  let component: TakeoffGridSwissComponent;
  let fixture: ComponentFixture<TakeoffGridSwissComponent>;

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
      declarations: [TakeoffGridSwissComponent, MockComponent(MEPGridComponent)],
      providers: [{ provide: TakeoffGridConfigFactory, useFactory: () => takeoffGridConfigFactoryStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffGridSwissComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should retrive the grid configuration', () => {
    const takeoffGridConfigFactory: TakeoffGridConfigFactory = TestBed.inject(TakeoffGridConfigFactory);
    const takeoffGridConfigFactorySpy = spyOn(takeoffGridConfigFactory, 'getGridOptions').and.returnValue(<any>{
      options: []
    });

    fixture = TestBed.createComponent(TakeoffGridSwissComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(takeoffGridConfigFactorySpy).toHaveBeenCalledWith(ContentViewType.Swiss);
  });
});
