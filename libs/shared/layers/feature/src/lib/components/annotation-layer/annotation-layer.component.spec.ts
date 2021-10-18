import { AnnotationLayerComponent } from './annotation-layer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockComponent, MockModule } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { ManageAnnotationLayerComponent } from '../manage-annotation-layer/manage-annotation-layer.component';

describe('AnnotationLayerComponent', () => {
  let component: AnnotationLayerComponent;
  let fixture: ComponentFixture<AnnotationLayerComponent>;
  const stateServiceStub = {
    featureLayers$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
      declarations: [AnnotationLayerComponent, MockComponent(ManageAnnotationLayerComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isManageLayerVisible true value on onManageLayerClicked()', () => {
    component.onManageLayerClicked();
    fixture.detectChanges();

    const results = [];
    component.isManageLayerVisible$.subscribe((value) => {
      results.push(value);
    });

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(true);
  });

  it('should set isManageLayerVisible false value on onManageLayerCancelled()', () => {
    component.onManageLayerCancelled();
    fixture.detectChanges();

    const results = [];
    component.isManageLayerVisible$.subscribe((value) => {
      results.push(value);
    });

    expect(results.length).toBe(1);
    expect(results[0]).toEqual(false);
  });
});
