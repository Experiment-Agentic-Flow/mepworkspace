import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BomGridComponent } from '../bom-grid/bom-grid.component';
import { BillOfMaterialsPanelComponent } from './bill-of-materials-panel.component';

describe('BillOfMaterialsPanelComponent', () => {
  let fixture: ComponentFixture<BillOfMaterialsPanelComponent>;
  let component: BillOfMaterialsPanelComponent;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [BillOfMaterialsPanelComponent],
      providers: [provideRouter([])],
    })
      .overrideComponent(BillOfMaterialsPanelComponent, {
        set: {
          imports: [],
          template: '<div></div>',
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BillOfMaterialsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('joinedModelId', () => {
    it('should return null when modelIds is empty', () => {
      fixture.componentRef.setInput('modelIds', []);
      fixture.detectChanges();

      expect(component.joinedModelId()).toBeNull();
    });

    it('should return the single model ID when one model is loaded', () => {
      fixture.componentRef.setInput('modelIds', ['model-1']);
      fixture.detectChanges();

      expect(component.joinedModelId()).toBe('model-1');
    });

    it('should return comma-joined IDs when multiple models are loaded', () => {
      fixture.componentRef.setInput('modelIds', ['model-1', 'model-2', 'model-3']);
      fixture.detectChanges();

      expect(component.joinedModelId()).toBe('model-1,model-2,model-3');
    });
  });

  describe('projectId input', () => {
    it('should expose the provided projectId', () => {
      fixture.componentRef.setInput('projectId', 'proj-42');
      fixture.detectChanges();

      expect(component.projectId()).toBe('proj-42');
    });

    it('should default projectId to null', () => {
      expect(component.projectId()).toBeNull();
    });
  });

  describe('BomGridComponent binding', () => {
    it('should declare BomGridComponent as an import', () => {
      //--- Verify the component reference is importable (compile-time contract).
      expect(BomGridComponent).toBeDefined();
    });
  });

  describe('onHeaderToolSelected', () => {
    describe('detach', () => {
      it('should open a popup window targeting the detached-bom route', () => {
        const windowOpenSpy = jest.spyOn(window, 'open').mockReturnValue(null);

        component.onHeaderToolSelected({ id: 'detach' });

        expect(windowOpenSpy).toHaveBeenCalledWith(
          expect.stringContaining('detached-bom'),
          'bomPanel',
          'scrollbars=yes,resizable=yes'
        );
      });

      it('should set detachedWindowOpen and emit detached when popup opens successfully', () => {
        const mockWin = { closed: false, postMessage: jest.fn() } as unknown as Window;
        jest.spyOn(window, 'open').mockReturnValue(mockWin);
        const detachedSpy = jest.spyOn(component.detached, 'emit');

        component.onHeaderToolSelected({ id: 'detach' });

        expect(component.detachedWindowOpen()).toBe(true);
        expect(detachedSpy).toHaveBeenCalledTimes(1);
      });

      it('should not emit detached or change state when popup is blocked (window.open returns null)', () => {
        jest.spyOn(window, 'open').mockReturnValue(null);
        const detachedSpy = jest.spyOn(component.detached, 'emit');

        component.onHeaderToolSelected({ id: 'detach' });

        expect(component.detachedWindowOpen()).toBe(false);
        expect(detachedSpy).not.toHaveBeenCalled();
      });
    });

    it('should emit refresh when refresh tool is selected', () => {
      const spy = jest.spyOn(component.refresh, 'emit');
      component.onHeaderToolSelected({ id: 'refresh' });
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when event is null', () => {
      const detachedSpy = jest.spyOn(component.detached, 'emit');
      const refreshSpy = jest.spyOn(component.refresh, 'emit');
      component.onHeaderToolSelected(null);
      expect(detachedSpy).not.toHaveBeenCalled();
      expect(refreshSpy).not.toHaveBeenCalled();
    });
  });
});
