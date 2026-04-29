import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule } from 'ng-mocks';
import { RestoreDrawingComponent } from './restore-drawing.component';

validateDevExtremeLicense();

describe('RestoreDrawingComponent', () => {
  let component: RestoreDrawingComponent;
  let fixture: ComponentFixture<RestoreDrawingComponent>;

  const defaultCurrentDrawing = { id: 'current-id', versionNumber: 3, versionText: 'v3' } as Drawing;
  const defaultPreviousDrawing = { id: 'previous-id', versionNumber: 2, versionText: undefined } as Drawing;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;

    await TestBed.configureTestingModule({
      imports: [
        RestoreDrawingComponent,
        MockModule(DxPopupModule),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  function createComponent(inputs: { currentDrawing?: Drawing; previousDrawing?: Drawing } = {}) {
    fixture = TestBed.createComponent(RestoreDrawingComponent);
    fixture.componentRef.setInput('currentDrawing', inputs.currentDrawing ?? defaultCurrentDrawing);
    fixture.componentRef.setInput('previousDrawing', inputs.previousDrawing ?? defaultPreviousDrawing);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('closeDialog', () => {
    it('should emit done when not in progress', () => {
      createComponent();
      jest.spyOn(component.done, 'emit');

      component.closeDialog();

      expect(component.done.emit).toHaveBeenCalled();
    });

    it('should not emit done when in progress', () => {
      createComponent();
      component.inProgress.set(true);
      jest.spyOn(component.done, 'emit');

      component.closeDialog();

      expect(component.done.emit).not.toHaveBeenCalled();
    });
  });

  describe('restoreDrawing', () => {
    it('should log a message when called', () => {
      createComponent();
      jest.spyOn(console, 'log').mockImplementation(() => undefined);

      component.restoreDrawing();

      expect(console.log).toHaveBeenCalledWith('Restore drawing version clicked');
    });
  });
});
