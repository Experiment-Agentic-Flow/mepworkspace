import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateModelVersionDialogComponent } from './update-model-version-dialog.component';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';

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
    beforeEach(() => {
      // Set up model input required for template to render properly
      component.model = {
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
      fixture.detectChanges();
    });

    it('should emit update event when update button is clicked', () => {
      const emitSpy = jest.spyOn(component.update, 'emit');

      const updateButton = fixture.debugElement.query(By.css('.btn-primary'));
      updateButton.nativeElement.click();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should emit close event when close button is clicked', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');

      const closeButton = fixture.debugElement.query(By.css('.theme-button-outline'));
      closeButton.nativeElement.click();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should emit change event when change button is clicked', () => {
      const emitSpy = jest.spyOn(component.change, 'emit');

      const changeButton = fixture.debugElement.query(By.css('.change-link'));
      changeButton.nativeElement.click();

      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
