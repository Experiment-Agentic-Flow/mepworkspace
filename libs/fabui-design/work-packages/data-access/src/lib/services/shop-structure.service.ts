import { Injectable, signal, computed } from '@angular/core';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import {
  Workshop,
  WorkArea,
  WorkshopStatus,
  DEFAULT_WORKSHOPS,
  RoutingRule,
  DEFAULT_ROUTING_RULES,
} from '../models/workshop.model';

/**
 * Centralized service for managing the shop structure (workshops and work areas).
 * Acts as the single source of truth consumed by settings UI, prioritize board,
 * filters, tables, and any component that needs shop hierarchy data.
 *
 * Currently backed by in-memory seed data; designed for easy migration to an API.
 */
@Injectable({
  providedIn: 'root',
})
export class ShopStructureService {
  private workshopsSignal = signal<Workshop[]>(structuredClone(DEFAULT_WORKSHOPS));
  private selectedWorkshopIdSignal = signal<string | null>(DEFAULT_WORKSHOPS[0]?.id ?? null);

  /** All configured workshops (with nested work areas) */
  readonly workshops = this.workshopsSignal.asReadonly();

  /** Currently selected workshop ID (used by the prioritize board) */
  readonly selectedWorkshopId = this.selectedWorkshopIdSignal.asReadonly();

  /** The currently selected workshop object */
  readonly selectedWorkshop = computed(() => {
    const id = this.selectedWorkshopIdSignal();
    return id ? (this.workshopsSignal().find((ws) => ws.id === id) ?? null) : null;
  });

  /** Work areas belonging to the currently selected workshop */
  readonly selectedWorkAreas = computed(() => {
    return this.selectedWorkshop()?.workAreas ?? [];
  });

  /** Flat list of all work areas across all workshops */
  readonly allWorkAreas = computed(() => {
    return this.workshopsSignal().flatMap((ws) => ws.workAreas);
  });

  /** Only workshops with 'active' status — used by the prioritize board */
  readonly activeWorkshops = computed(() => {
    return this.workshopsSignal().filter((ws) => ws.status === 'active');
  });

  // ============================================
  // SELECTION
  // ============================================

  selectWorkshop(workshopId: string | null): void {
    this.selectedWorkshopIdSignal.set(workshopId);
  }

  // ============================================
  // WORKSHOP CRUD
  // ============================================

  addWorkshop(workshop: Omit<Workshop, 'workAreas'>): Workshop {
    const newWorkshop: Workshop = { ...workshop, workAreas: [] };
    this.workshopsSignal.update((ws) => [...ws, newWorkshop]);
    return newWorkshop;
  }

  updateWorkshop(
    id: string,
    changes: Partial<Pick<Workshop, 'name' | 'code' | 'description' | 'status' | 'color' | 'sortOrder'>>
  ): void {
    this.workshopsSignal.update((workshops) => workshops.map((ws) => (ws.id === id ? { ...ws, ...changes } : ws)));
  }

  deleteWorkshop(id: string): void {
    this.workshopsSignal.update((ws) => ws.filter((w) => w.id !== id));
    if (this.selectedWorkshopIdSignal() === id) {
      const remaining = this.workshopsSignal();
      this.selectedWorkshopIdSignal.set(remaining[0]?.id ?? null);
    }
  }

  // ============================================
  // WORK AREA CRUD
  // ============================================

  addWorkArea(workArea: WorkArea): WorkArea {
    const normalized: WorkArea = { ...workArea, routingRules: workArea.routingRules ?? [] };
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) =>
        ws.id === normalized.workshopId ? { ...ws, workAreas: [...ws.workAreas, normalized] } : ws
      )
    );
    return normalized;
  }

  updateWorkArea(
    workAreaId: string,
    changes: Partial<Pick<WorkArea, 'name' | 'code' | 'description' | 'color' | 'sortOrder' | 'workflowId'>>
  ): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => ({
        ...ws,
        workAreas: ws.workAreas.map((wa) => (wa.id === workAreaId ? { ...wa, ...changes } : wa)),
      }))
    );
  }

  deleteWorkArea(workAreaId: string): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => ({
        ...ws,
        workAreas: ws.workAreas.filter((wa) => wa.id !== workAreaId),
      }))
    );
  }

  // ============================================
  // REORDERING
  // ============================================

  reorderWorkshops(fromIndex: number, toIndex: number): void {
    this.workshopsSignal.update((workshops) => {
      const reordered = [...workshops];
      moveItemInArray(reordered, fromIndex, toIndex);
      return reordered.map((ws, i) => ({ ...ws, sortOrder: i + 1 }));
    });
  }

  reorderWorkAreas(workshopId: string, fromIndex: number, toIndex: number): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => {
        if (ws.id !== workshopId) return ws;
        const reordered = [...ws.workAreas];
        moveItemInArray(reordered, fromIndex, toIndex);
        return { ...ws, workAreas: reordered.map((wa, i) => ({ ...wa, sortOrder: i + 1 })) };
      })
    );
  }

  // ============================================
  // LOOKUPS
  // ============================================

  getWorkshopById(id: string): Workshop | undefined {
    return this.workshopsSignal().find((ws) => ws.id === id);
  }

  getWorkshopBySlug(slug: string): Workshop | undefined {
    return this.workshopsSignal().find((ws) => ws.slug === slug);
  }

  getWorkAreaById(id: string): WorkArea | undefined {
    return this.allWorkAreas().find((wa) => wa.id === id);
  }

  getWorkAreaBySlug(slug: string): WorkArea | undefined {
    return this.allWorkAreas().find((wa) => wa.slug === slug);
  }

  getWorkAreasByWorkshopId(workshopId: string): WorkArea[] {
    return this.getWorkshopById(workshopId)?.workAreas ?? [];
  }

  /** Find the parent workshop for a given work area slug */
  getWorkshopForWorkArea(workAreaSlug: string): Workshop | undefined {
    return this.workshopsSignal().find((ws) => ws.workAreas.some((wa) => wa.slug === workAreaSlug));
  }

  getWorkAreaName(slug: string): string {
    return this.getWorkAreaBySlug(slug)?.name ?? slug;
  }

  getWorkshopName(slug: string): string {
    return this.getWorkshopBySlug(slug)?.name ?? slug;
  }

  /** Generate a unique ID for a new workshop */
  generateWorkshopId(): string {
    return `ws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  /** Generate a unique ID for a new work area */
  generateWorkAreaId(): string {
    return `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  // ============================================
  // ROUTING RULES
  // ============================================

  private routingRulesSignal = signal<RoutingRule[]>(structuredClone(DEFAULT_ROUTING_RULES));

  readonly routingRules = this.routingRulesSignal.asReadonly();

  readonly enabledRoutingRules = computed(() => this.routingRulesSignal().filter((r) => r.enabled));

  addRoutingRule(rule: RoutingRule): void {
    this.routingRulesSignal.update((rules) => [...rules, rule]);
  }

  updateRoutingRule(id: string, changes: Partial<Omit<RoutingRule, 'id'>>): void {
    this.routingRulesSignal.update((rules) => rules.map((r) => (r.id === id ? { ...r, ...changes } : r)));
  }

  deleteRoutingRule(id: string): void {
    this.routingRulesSignal.update((rules) => rules.filter((r) => r.id !== id));
  }

  generateRuleId(): string {
    return `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  // ============================================
  // PER-WORK-AREA ROUTING RULES
  // ============================================

  getWorkAreaRoutingRules(workAreaId: string): RoutingRule[] {
    const workArea = this.getWorkAreaById(workAreaId);
    return workArea?.routingRules ?? [];
  }

  addWorkAreaRoutingRule(workAreaId: string, rule: RoutingRule): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => ({
        ...ws,
        workAreas: ws.workAreas.map((wa) =>
          wa.id === workAreaId ? { ...wa, routingRules: [...(wa.routingRules ?? []), rule] } : wa
        ),
      }))
    );
  }

  updateWorkAreaRoutingRule(workAreaId: string, ruleId: string, changes: Partial<Omit<RoutingRule, 'id'>>): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => ({
        ...ws,
        workAreas: ws.workAreas.map((wa) =>
          wa.id === workAreaId
            ? {
                ...wa,
                routingRules: (wa.routingRules ?? []).map((rule) =>
                  rule.id === ruleId ? { ...rule, ...changes } : rule
                ),
              }
            : wa
        ),
      }))
    );
  }

  deleteWorkAreaRoutingRule(workAreaId: string, ruleId: string): void {
    this.workshopsSignal.update((workshops) =>
      workshops.map((ws) => ({
        ...ws,
        workAreas: ws.workAreas.map((wa) =>
          wa.id === workAreaId
            ? { ...wa, routingRules: (wa.routingRules ?? []).filter((rule) => rule.id !== ruleId) }
            : wa
        ),
      }))
    );
  }

  /**
   * Resolve routing rules for a work package: per-work-area rules first, then global fallback.
   */
  resolveRoutingRulesForWorkPackage(workAreaSlugs: string[]): RoutingRule[] {
    const perAreaRules = this.allWorkAreas()
      .filter((wa) => workAreaSlugs.includes(wa.slug))
      .flatMap((wa) => (wa.routingRules ?? []).filter((rule) => rule.enabled));
    if (perAreaRules.length > 0) {
      return perAreaRules;
    }
    return this.enabledRoutingRules();
  }
}
