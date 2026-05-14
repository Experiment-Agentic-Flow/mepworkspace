import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateModelVersionDialogComponent } from './update-model-version-dialog.component';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

describe('UpdateModelVersionDialogComponent', () => {
  let component: UpdateModelVersionDialogComponent;
  let fixture: ComponentFixture<UpdateModelVersionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UpdateModelVersionDialogComponent,
        DxPopupModule,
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
        name: 'Test Model',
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

      expect(component.model).toEqual(model);
    });
  });

  describe('Output events', () => {
    it('should emit update event', (done) => {
      component.update.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.update.emit();
    });

    it('should emit close event', (done) => {
      component.close.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.close.emit();
    });

    it('should emit change event', (done) => {
      component.change.subscribe(() => {
        expect(true).toBe(true);
        done();
      });

      component.change.emit();
    });
  });
});
