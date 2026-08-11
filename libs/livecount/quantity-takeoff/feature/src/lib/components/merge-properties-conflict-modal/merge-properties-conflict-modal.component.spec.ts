import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { MergePropertiesConflictModalComponent } from './merge-properties-conflict-modal.component';
import { ManagePropertyRowComponent } from '@hcworkspace/livecount/quantity-takeoff/ui';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';

describe('MergePropertiesConflictModalComponent', () => {
  let component: MergePropertiesConflictModalComponent;
  let fixture: ComponentFixture<MergePropertiesConflictModalComponent>;

  const mockProperties: PropertyInfo[] = [
    { id: 'prop-1', name: 'Length', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
    { id: 'prop-2', name: 'Width', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MergePropertiesConflictModalComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    })
      .overrideComponent(MergePropertiesConflictModalComponent, {
        set: {
          imports: [TranslocoModule, MockComponent(ManagePropertyRowComponent)],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MergePropertiesConflictModalComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('sourceProperties sync', () => {
    it('should seed orderedProperties from sourceProperties as a clone', () => {
      // Arrange
      fixture.componentRef.setInput('sourceProperties', mockProperties);

      // Act
      fixture.detectChanges();
      TestBed.flushEffects();

      // Assert
      expect(component.orderedProperties()).toEqual(mockProperties);
      expect(component.orderedProperties()).not.toBe(mockProperties);
    });

    it('should update orderedProperties when sourceProperties input changes', () => {
      // Arrange
      fixture.componentRef.setInput('sourceProperties', mockProperties);
      fixture.detectChanges();
      TestBed.flushEffects();

      const updatedProperties: PropertyInfo[] = [mockProperties[1]];

      // Act
      fixture.componentRef.setInput('sourceProperties', updatedProperties);
      fixture.detectChanges();
      TestBed.flushEffects();

      // Assert
      expect(component.orderedProperties()).toEqual(updatedProperties);
    });
  });

  describe('onReordered', () => {
    it('should update orderedProperties with a clone of the reordered array', () => {
      // Arrange
      fixture.componentRef.setInput('sourceProperties', mockProperties);
      fixture.detectChanges();
      TestBed.flushEffects();
      const reordered = [mockProperties[1], mockProperties[0]];

      // Act
      component.onReordered(reordered);

      // Assert
      expect(component.orderedProperties()).toEqual(reordered);
      expect(component.orderedProperties()).not.toBe(reordered);
    });
  });

  describe('onCancel', () => {
    it('should emit the cancel output', () => {
      // Arrange
      fixture.detectChanges();
      const cancelSpy = jest.fn();
      component.cancel.subscribe(cancelSpy);

      // Act
      component.onCancel();

      // Assert
      expect(cancelSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onConfirmMerge', () => {
    it('should emit confirmMerge with the current orderedProperties', () => {
      // Arrange
      fixture.componentRef.setInput('sourceProperties', mockProperties);
      fixture.detectChanges();
      TestBed.flushEffects();
      const confirmMergeSpy = jest.fn();
      component.confirmMerge.subscribe(confirmMergeSpy);

      // Act
      component.onConfirmMerge();

      // Assert
      expect(confirmMergeSpy).toHaveBeenCalledWith(mockProperties);
    });
  });
});
