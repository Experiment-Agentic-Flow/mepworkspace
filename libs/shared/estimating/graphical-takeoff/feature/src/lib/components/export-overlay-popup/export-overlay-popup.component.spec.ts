import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';

import { ExportOverlayPopupComponent } from './export-overlay-popup.component';

describe('ExportOverlayDialogComponent', () => {
  let component: ExportOverlayPopupComponent;
  let fixture: ComponentFixture<ExportOverlayPopupComponent>;

  beforeEach(async () => {
    const stateServiceMock = MockService(StateService, {
      downloadDrawingOverlay: () => {}
    });

    await TestBed.configureTestingModule({
      declarations: [ExportOverlayPopupComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportOverlayPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onClickOverlay', () => {
    it('should remove the overlay id from the list if it exists', () => {
      component.selectedOverlays.add('123');
      component.selectedOverlays.add('456');
      component.onClickOverlay({ id: '123'});
      expect(component.selectedOverlays.size).toEqual(1);
    });

    it('should add the overlay id from the list if it does not exist', () => {
      component.selectedOverlays.clear();
      component.onClickOverlay({ id: '123'});
      component.onClickOverlay({ id: '456'});
      expect(component.selectedOverlays.size).toEqual(2);
    });
  });

  it('cancel() should emit on closeClicked', () => {
    spyOn(component.closeClicked, 'emit');
    component.cancel();

    expect(component.closeClicked.emit).toHaveBeenCalled();
  });
});
