import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FileProcessingDashboardGridComponent } from './file-processing-dashboard-grid.component';

describe('FileProcessingDashboardGridComponent', () => {
  let component: FileProcessingDashboardGridComponent;
  let fixture: ComponentFixture<FileProcessingDashboardGridComponent>;
  let router: { navigate: jest.Mock };

  beforeEach(async () => {
    router = { navigate: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [FileProcessingDashboardGridComponent],
      providers: [{ provide: Router, useValue: router }],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingDashboardGridComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => jest.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('openMapping()', () => {
    it('should navigate to /mapping', () => {
      component.openMapping();

      expect(router.navigate).toHaveBeenCalledWith(['/mapping']);
    });
  });

  describe('expandAll()', () => {
    it('should call instance.expandAll(0) on the data grid', () => {
      const mockInstance = { expandAll: jest.fn() };
      jest.spyOn(component as any, 'dataGrid').mockReturnValue({ instance: mockInstance } as any);

      component.expandAll();

      expect(mockInstance.expandAll).toHaveBeenCalledWith(0);
    });

    it('should not throw when dataGrid is undefined', () => {
      jest.spyOn(component as any, 'dataGrid').mockReturnValue(undefined);

      expect(() => component.expandAll()).not.toThrow();
    });
  });

  describe('openStep()', () => {
    it('should navigate to /file-processing/:fileId/mapping with the given fileId', () => {
      component.openStep('abc-123');

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing', 'abc-123', 'mapping']);
    });

    it('should default to fileId "1" when no argument is provided', () => {
      component.openStep();

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing', '1', 'mapping']);
    });
  });
});
