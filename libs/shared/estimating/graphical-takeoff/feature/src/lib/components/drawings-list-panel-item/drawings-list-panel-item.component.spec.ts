import { ScrollingModule } from '@angular/cdk/scrolling';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Pipe, PipeTransform, provideZoneChangeDetection } from '@angular/core';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';

import { DrawingsListPanelItemComponent } from './drawings-list-panel-item.component';

describe('DrawingsListPanelItemComponent', () => {
  let component: DrawingsListPanelItemComponent;
  let fixture: ComponentFixture<DrawingsListPanelItemComponent>;

  const statusItemsDefault = [
    {
      id: StatusType.None,
      text: 'drawingsFeature.newDrawingList.drawingStatus.none',
      background: '#CBCDD6',
      textColor: '#252A2E',
    },
    {
      id: StatusType.NewVersion,
      text: 'drawingsFeature.newDrawingList.drawingStatus.newVersion',
      background: '#0063A3',
      textColor: '#FFFFFF',
    },
    {
      id: StatusType.InProgress,
      text: 'drawingsFeature.newDrawingList.drawingStatus.inProgress',
      background: '#FBAD26',
      textColor: '#252A2E',
    },
    {
      id: StatusType.Complete,
      text: 'drawingsFeature.newDrawingList.drawingStatus.complete',
      background: '#006638',
      textColor: '#FFFFFF',
    },
  ]

  @Pipe({
    name: 'drawingFullName',
    standalone: true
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
        MockDrawingFullNamePipe
      ],
      declarations: [DrawingsListPanelItemComponent],
      providers: [
        provideZoneChangeDetection()
      ],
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
    it('default values', () => {
      createComponent();

      expect(component.allStatusItems).toEqual(statusItemsDefault);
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

  describe('onChange', () => {
    it('should emit a drawingStatusChanged event', () => {
      createComponent();

      const drawing = {
        id: 'drawing1',
        status: 0,
      } as Drawing;
      component.drawing = drawing;

      jest.spyOn(component.drawingStatusChanged, 'emit').mockImplementation(() => {});

      component.onChange( {
        id: 3,
        text: 'new Version',
        textColor: '#FFFFFF',
      });

      expect(component.drawingStatusChanged.emit).toHaveBeenCalledWith({drawing: drawing, newStatus: 3});
    });
  });

  describe('Set Drawing Input', () => {
    it('should not mutate the original allStatusItems array when filtering', () => {
      createComponent();
      const original = [...component.allStatusItems];

      component.drawing = { id: 'drawing1', status: StatusType.None } as Drawing;
      const filtered1 = component.statusItems;
      component.drawing = { id: 'drawing1', status: StatusType.NewVersion } as Drawing;
      const filtered2 = component.statusItems;

      expect(component.allStatusItems).toEqual(original);
      expect(filtered1).not.toBe(component.statusItems);
      expect(filtered2).toBe(component.statusItems);
    });

    it('should set the selected status to the drawing status and set the selectedStatusItem', () => {
      createComponent();
      component.drawing = {
        id: 'drawing1',
        status: 0,
      } as Drawing;

      fixture.detectChanges();

      expect(component.selectedStatus).toEqual(0);
      expect(component.selectedStatusItem).toEqual({
        id: 0,
        text: 'drawingsFeature.newDrawingList.drawingStatus.none',
        background: '#CBCDD6',
        textColor: '#252A2E',
      });
    });

    it('should filter New Version out of statusItems when New Version is not the current status', () => {
      createComponent();

      component.drawing = {
        id: 'drawing1',
        status: StatusType.None,
      } as Drawing;

      fixture.detectChanges();

      expect(component.statusItems).toEqual([
        {
          id: StatusType.None,
          text: 'drawingsFeature.newDrawingList.drawingStatus.none',
          background: '#CBCDD6',
          textColor: '#252A2E',
        },
        {
          id: StatusType.InProgress,
          text: 'drawingsFeature.newDrawingList.drawingStatus.inProgress',
          background: '#FBAD26',
          textColor: '#252A2E',
        },
        {
          id: StatusType.Complete,
          text: 'drawingsFeature.newDrawingList.drawingStatus.complete',
          background: '#006638',
          textColor: '#FFFFFF',
        }
      ]);
    });

    it('should include New Version in statusItems when it is the current drawing status', () => {
      fixture = TestBed.createComponent(DrawingsListPanelItemComponent);
      component = fixture.componentInstance;
      component.drawing = {
        id: 'drawing1',
        status: StatusType.NewVersion,
        name: 'test_name',
      } as Drawing;

      component.activeDrawing = {
        id: 'drawing2',
        status: StatusType.NewVersion,
        name: 'test_name',
      } as Drawing;

      fixture.detectChanges();

      expect(component.statusItems).toEqual(statusItemsDefault);
    });
  });
});
