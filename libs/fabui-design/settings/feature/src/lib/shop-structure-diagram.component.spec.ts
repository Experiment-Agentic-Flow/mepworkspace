import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ModusWcCollapseComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { ModalComponent } from '../../../../shared/feature/src/lib/components/modal/modal.component';
import { ShopStructureDiagramComponent } from './shop-structure-diagram.component';
import { ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { CheckpointPoolService, WorkflowService } from '@hcworkspace/fabui-design/shop-floor/data-access';
import { SHOP_CHECKPOINTS } from '@hcworkspace/fabui-design/shop-floor/data-access';

describe('ShopStructureDiagramComponent', () => {
  let fixture: ComponentFixture<ShopStructureDiagramComponent>;
  let component: ShopStructureDiagramComponent;

  const workshops = signal([
    {
      id: 'ws-pipe-shop',
      slug: 'pipe-shop',
      name: 'Pipe Shop',
      code: 'PIPE',
      status: 'active' as const,
      workAreas: [
        {
          id: 'wa-copper',
          slug: 'copper',
          name: 'Copper Area',
          workshopId: 'ws-pipe-shop',
          color: '#e87722',
          workflowId: 'wf-copper',
          routingRules: [
            {
              id: 'rule-copper',
              conditionType: 'material' as const,
              conditionValue: 'Copper',
              targetWorkAreaSlug: 'copper',
              enabled: true,
            },
          ],
        },
      ],
    },
  ]);

  const shopStructureMock = {
    workshops: jest.fn(() => workshops()),
    allWorkAreas: jest.fn(() => workshops()[0].workAreas),
    getWorkshopById: jest.fn((id: string) => workshops().find((ws) => ws.id === id)),
    getWorkAreaById: jest.fn((id: string) => workshops()[0].workAreas.find((wa) => wa.id === id)),
    routingRules: jest.fn(() => []),
  };

  const workflowServiceMock = {
    getWorkflowById: jest.fn(() => ({
      id: 'wf-copper',
      name: 'Copper Area Workflow',
      workAreaId: 'wa-copper',
      checkpoints: [],
    })),
    getWorkflowForWorkArea: jest.fn(() => ({
      id: 'wf-copper',
      name: 'Copper Area Workflow',
      workAreaId: 'wa-copper',
      checkpoints: [],
    })),
    getOrderedCheckpointsForWorkflow: jest.fn(() => [
      { checkpointId: 'cp-cutting', sortOrder: 1, isRequired: true, checkpoint: SHOP_CHECKPOINTS[0] },
      { checkpointId: 'cp-shipping', sortOrder: 2, isRequired: true, checkpoint: SHOP_CHECKPOINTS[5] },
    ]),
  };

  const checkpointPoolMock = {
    enabledCheckpoints: jest.fn(() => SHOP_CHECKPOINTS.filter((cp) => cp.isEnabled)),
  };

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ShopStructureDiagramComponent],
      providers: [
        { provide: ShopStructureService, useValue: shopStructureMock },
        { provide: WorkflowService, useValue: workflowServiceMock },
        { provide: CheckpointPoolService, useValue: checkpointPoolMock },
      ],
    })
      .overrideComponent(ShopStructureDiagramComponent, {
        set: {
          imports: [CommonModule, ModusWcCollapseComponent, ModusWcIconComponent, ModalComponent],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ShopStructureDiagramComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open with the first shop and work area selected', () => {
    component.open();
    fixture.detectChanges();

    expect(component.visible()).toBe(true);
    expect(component.selectedWorkshopId()).toBe('ws-pipe-shop');
    expect(component.selectedWorkAreaId()).toBe('wa-copper');
  });

  it('should render shop terminology and educational sections', () => {
    component.open();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('How it fits together');
    expect(text).toContain('What happens at runtime');
    expect(text).toContain('Explore your structure');
    expect(text).toContain('Shops');
    expect(text).not.toContain('Workshops');
  });

  it('should show checkpoint pool preview and department badges', () => {
    component.open();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Checkpoint pool');
    expect(text).toContain('Cutting');
    expect(text).toContain('Fab');
    expect(text).toContain('Ship');
  });

  it('should persist section collapse state in localStorage', () => {
    component.onSectionExpandedChange('config', { detail: { expanded: false } } as CustomEvent<{ expanded: boolean }>);
    component.onSectionExpandedChange('runtime', { detail: { expanded: false } } as CustomEvent<{ expanded: boolean }>);

    const stored = JSON.parse(localStorage.getItem('fabui-shop-overview-sections') ?? '{}');
    expect(stored.config).toBe(false);
    expect(stored.runtime).toBe(false);
    expect(stored.explorer).toBe(true);
  });

  it('should update selected work area when a shop is selected', () => {
    component.open();
    component.selectWorkshop('ws-pipe-shop');
    fixture.detectChanges();

    expect(component.selectedWorkAreaId()).toBe('wa-copper');
    expect(component.workflowCheckpoints().length).toBeGreaterThan(0);
  });

  it('should close the modal and expose department helpers', () => {
    component.open();
    component.close();

    expect(component.visible()).toBe(false);
    expect(component.departmentLabel('Fabrication')).toBe('Fab');
    expect(component.departmentColor('Shipping')).toBe('#e87722');
    expect(component.rollupChipStyle('fabrication').backgroundColor).toBe('#fbad26');
  });

  it('should select a work area and sync its parent shop', () => {
    component.open();
    component.selectWorkArea('wa-copper');

    expect(component.selectedWorkAreaId()).toBe('wa-copper');
    expect(component.selectedWorkshopId()).toBe('ws-pipe-shop');
  });
});
