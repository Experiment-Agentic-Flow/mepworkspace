import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { RestoreDrawingComponent } from './restore-drawing.component';

validateDevExtremeLicense();

describe('RestoreDrawingComponent', () => {
  let component: RestoreDrawingComponent;
  let fixture: ComponentFixture<RestoreDrawingComponent>;
  let versionDrawingsFacade: VersionDrawingsFacade;
  let restoreDrawingVersionSuccess$: Subject<void>;
  let restoreDrawingVersionErrored$: Subject<void>;

  const defaultCurrentDrawing = { id: 'current-id', versionNumber: 3, versionText: 'v3' } as Drawing;
  const defaultPreviousDrawing = { id: 'previous-id', versionNumber: 2, versionText: undefined } as Drawing;

  beforeEach(async () => {
    component = undefined;
    fixture = undefined;
    restoreDrawingVersionSuccess$ = new Subject<void>();
    restoreDrawingVersionErrored$ = new Subject<void>();

    versionDrawingsFacade = MockService(VersionDrawingsFacade, {
      restoreDrawingVersionSuccess$: restoreDrawingVersionSuccess$.asObservable(),
      restoreDrawingVersionErrored$: restoreDrawingVersionErrored$.asObservable(),
      restoreDrawingVersion: jest.fn(),
    });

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
      providers: [
        provideZoneChangeDetection(),
        { provide: VersionDrawingsFacade, useFactory: () => versionDrawingsFacade },
      ],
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
    it('should emit cancel when not in progress', () => {
      createComponent();
      jest.spyOn(component.cancel, 'emit');

      component.closeDialog();

      expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should not emit cancel when in progress', () => {
      createComponent();
      component.inProgress.set(true);
      jest.spyOn(component.cancel, 'emit');

      component.closeDialog();

      expect(component.cancel.emit).not.toHaveBeenCalled();
    });
  });

  describe('restoreDrawing', () => {
    it('should set inProgress to true and call restoreDrawingVersion with previousDrawing id and currentDrawing id', () => {
      createComponent();

      component.restoreDrawing();

      expect(component.inProgress()).toBe(true);
      expect(versionDrawingsFacade.restoreDrawingVersion).toHaveBeenCalledWith('previous-id', 'current-id');
    });
  });

  describe('restoreDrawingVersionErrored$ subscription', () => {
    it('should set inProgress to false when restoreDrawingVersionErrored$ emits', () => {
      // Arrange
      createComponent();
      component.inProgress.set(true);

      // Act
      restoreDrawingVersionErrored$.next();

      // Assert
      expect(component.inProgress()).toBe(false);
    });

    it('should emit complete when restoreDrawingVersionErrored$ emits', () => {
      // Arrange
      createComponent();
      jest.spyOn(component.complete, 'emit');

      // Act
      restoreDrawingVersionErrored$.next();

      // Assert
      expect(component.complete.emit).toHaveBeenCalled();
    });
  });
});
