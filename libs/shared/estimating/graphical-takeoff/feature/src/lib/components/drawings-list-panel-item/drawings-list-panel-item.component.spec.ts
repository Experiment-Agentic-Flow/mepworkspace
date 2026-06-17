import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, Input, Pipe, PipeTransform, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';

import { DrawingsListPanelItemComponent } from './drawings-list-panel-item.component';

describe('DrawingsListPanelItemComponent', () => {
  let component: DrawingsListPanelItemComponent;
  let fixture: ComponentFixture<DrawingsListPanelItemComponent>;

  @Component({
    selector: 'mep-drawing-status-select',
    template: '',
  })
  class MockDrawingStatusSelectComponent {
    @Input() drawingId: string;
    @Input() isReadonly: boolean;
    @Input() variant: 'regular' | 'compact';
  }

  @Pipe({
    name: 'drawingFullName',
    standalone: true,
  })
  class MockDrawingFullNamePipe implements PipeTransform {
    transform(drawing: Drawing): string {
      if (!drawing) {
        return '';
      }
      if (drawing.numberText) {
        return `${drawing.numberText} - ${drawing.name}`;
      } else {
        return drawing.name;
      }
    }
  }

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        MockModule(ScrollingModule),
        MockDrawingFullNamePipe,
      ],
      declarations: [DrawingsListPanelItemComponent, MockDrawingStatusSelectComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsListPanelItemComponent);
    component = fixture.componentInstance;
    component.drawing = {
      id: 'drawing1',
      status: 0,
      name: 'test_name',
    } as Drawing;

    component.activeDrawing = {
      id: 'drawing2',
      status: 0,
      name: 'test_name',
    } as Drawing;

    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('initial values', () => {
    it('should pass the drawing id and readonly mode to the status select when the drawing is not active', () => {
      // Arrange
      createComponent();

      // Act
      const statusSelect = fixture.debugElement.query(By.directive(MockDrawingStatusSelectComponent))
        .componentInstance as MockDrawingStatusSelectComponent;

      // Assert
      expect(statusSelect.drawingId).toBe('drawing1');
      expect(statusSelect.isReadonly).toBe(true);
      expect(statusSelect.variant).toBe('compact');
    });
  });

  describe('onOpenInDetachedWindow', () => {
    it('should emit an openInDetachedWindow event', () => {
      createComponent();
      jest.spyOn(component.openInDetachedWindow, 'emit').mockImplementation(() => {});

      component.onOpenInDetachedWindow('test');

      expect(component.openInDetachedWindow.emit).toHaveBeenCalledWith('test');
    });
  });

  describe('onSetActiveDrawing', () => {
    it('should emit a setActiveDrawing event', () => {
      createComponent();
      jest.spyOn(component.setActiveDrawing, 'emit').mockImplementation(() => {});

      component.onSetActiveDrawing('test_id');

      expect(component.setActiveDrawing.emit).toHaveBeenCalledWith('test_id');
    });
  });

  describe('status select integration', () => {
    it('should pass editable mode to the status select when the drawing is active', () => {
      // Arrange
      createComponent();

      component.activeDrawing = {
        id: 'drawing1',
        name: 'test_name',
      } as Drawing;

      fixture.detectChanges();

      // Act
      const statusSelect = fixture.debugElement.query(By.directive(MockDrawingStatusSelectComponent))
        .componentInstance as MockDrawingStatusSelectComponent;

      // Assert
      expect(statusSelect.isReadonly).toBe(false);
      expect(statusSelect.variant).toBe('compact');
      expect(fixture.nativeElement.querySelector('.status-label')).toBeTruthy();
    });
  });
});
