import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;

  beforeEach(async () => {
    const modelsFacade = MockService(ModelsFacade, {
      createDeleteModelsSignalRConnection: jest.fn(),
      disconnectDeleteModelsSignalR: jest.fn(),
    });
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent)],
      providers: [provideZoneChangeDetection(), { provide: ModelsFacade, useValue: modelsFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call createDeleteModelsSignalRConnection on ngOnInit', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);
    const spy = jest.spyOn(modelsFacade, 'createDeleteModelsSignalRConnection');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should call disconnectDeleteModelsSignalR on ngOnDestroy', () => {
    const modelsFacade = TestBed.inject(ModelsFacade);
    const spy = jest.spyOn(modelsFacade, 'disconnectDeleteModelsSignalR');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });
});
