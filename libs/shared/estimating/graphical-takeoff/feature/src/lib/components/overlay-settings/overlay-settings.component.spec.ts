import { SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxNumberBoxModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { ExportOverlayPopupComponent } from '../export-overlay-popup/export-overlay-popup.component';
import { OverlaySettingsComponent } from './overlay-settings.component';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';


describe('OverlaySettingsComponent', () => {
  let component: OverlaySettingsComponent;
  let fixture: ComponentFixture<OverlaySettingsComponent>;
  let savedOverlaysService;
  let canvasManager: CanvasManager;

  beforeEach(async () => {
    canvasManager = MockService(CanvasManager);
    savedOverlaysService = {
      notifyOverlayClosed$: new Subject(),
    };

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        FormsModule,
        ReactiveFormsModule,
        DxTooltipModule,
        DxTemplateModule,
        DxNumberBoxModule,
        DevextremeTestDoublesModule,
      ],
      declarations: [OverlaySettingsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CanvasManager, useValue: canvasManager },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OverlaySettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
