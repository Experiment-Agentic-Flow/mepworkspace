import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ModelsContainerComponent } from './models-container.component';
import { ModelGridComponent } from '../../components/model-grid/model-grid.component';
import { MockComponent } from 'ng-mocks';

describe('ModelComponent', () => {
  let component: ModelsContainerComponent;
  let fixture: ComponentFixture<ModelsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ModelsContainerComponent, MockComponent(ModelGridComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
