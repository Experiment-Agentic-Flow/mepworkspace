import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateModelVersionDialogComponent } from './update-model-version-dialog.component';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';

describe('UpdateModelVersionDialogComponent', () => {
  let component: UpdateModelVersionDialogComponent;
  let fixture: ComponentFixture<UpdateModelVersionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UpdateModelVersionDialogComponent,
        MockModule(DxPopupModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateModelVersionDialogComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Input properties', () => {
    it('should accept model input', () => {
      const model = {
        id: 'model-1',
        estimateId: 'estimate-1',
        customerId: 'customer-1',
        status: 'Complete',
        activeProperties: [],
        groupingDefinition: [],
        selectedItemTypes: [],
        activeVersion: {
          connectVersionId: '1',
          connectFileId: 'file-1',
          name: 'Test Model',
          versionNumber: 1,
          isModelConverted: true,
          uploadedAt: '2024-01-01',
        },
        versions: [],
        newestAvailableVersion: {
          id: 'version-2',
          versionId: 'v2',
          name: 'Test Model v2',
          revision: 2,
        },
        baseVersionDetails: {
          id: 'version-1',
          versionId: 'v1',
          name: 'Test Model v1',
          revision: 1,
        },
      } as Model3D;

      component.model = model;
      fixture.detectChanges();

      expect(component.model).toEqual(model);
      expect(component.model.id).toEqual('model-1');
      expect(component.model.newestAvailableVersion?.name).toEqual('Test Model v2');
      expect(component.model.baseVersionDetails?.name).toEqual('Test Model v1');
    });
  });

  describe('Output events', () => {
    it('should emit update event when onUpdate is called', (done) => {
      component.update.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.onUpdate();
    });

    it('should emit close event when onClose is called', (done) => {
      component.close.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.onClose();
    });

    it('should emit change event when onChange is called', (done) => {
      component.change.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.onChange();
    });
  });
});
