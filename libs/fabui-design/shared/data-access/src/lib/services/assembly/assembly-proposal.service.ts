/**
 * Assembly Proposal Service
 * 
 * Intelligently proposes optimal assembly/spool groupings based on
 * fabrication best practices and domain-specific rules.
 */

import { Injectable, inject, signal, computed } from '@angular/core';
import { ConnectedElementSelectionService, ShippingConstraints } from './connected-element-selection.service';
import { ConnectedSelectionConfigService } from './connected-selection-config.service';
import { 
  getRulesForDomain, 
  findMatchingBreakRule, 
  DomainRuleSet,
  BreakPointRule,
} from './fabrication-rules';

/**
 * A proposed assembly with its elements and metadata
 */
export interface AssemblyProposal {
  id: string;
  suggestedName: string;
  elementIds: string[];
  dimensions: {
    length: number;
    width: number;
    height: number;
  } | null;
  breakReasons: {
    start: string;
    end: string;
  };
  score: number;
  warnings: string[];
  domain: 'pipes' | 'conduits' | 'ducts';
}

/**
 * Result of proposing assemblies
 */
export interface ProposalResult {
  success: boolean;
  proposals: AssemblyProposal[];
  totalElements: number;
  message: string;
}

/**
 * Scoring weights for assembly proposals
 */
export interface ProposalScoringConfig {
  shippingEfficiency: number;   // Weight for how well it uses shipping space
  logicalGrouping: number;      // Weight for respecting natural breaks
  handleability: number;        // Weight for reasonable size/weight
  awkwardBreakPenalty: number;  // Penalty for breaking mid-fitting
  oversizedPenalty: number;     // Penalty per unit over constraint
  undersizedPenalty: number;    // Penalty for very small assemblies
}

const DEFAULT_SCORING: ProposalScoringConfig = {
  shippingEfficiency: 30,
  logicalGrouping: 40,
  handleability: 20,
  awkwardBreakPenalty: -20,
  oversizedPenalty: -5,
  undersizedPenalty: -10,
};

@Injectable({ providedIn: 'root' })
export class AssemblyProposalService {
  private connectedSelection = inject(ConnectedElementSelectionService);
  private configService = inject(ConnectedSelectionConfigService);

  // ============================================
  // STATE
  // ============================================

  private readonly _proposals = signal<AssemblyProposal[]>([]);
  readonly proposals = this._proposals.asReadonly();

  private readonly _isAnalyzing = signal<boolean>(false);
  readonly isAnalyzing = this._isAnalyzing.asReadonly();

  // ============================================
  // PUBLIC METHODS
  // ============================================

  /**
   * Propose a single assembly around a reference element
   * Uses configuration settings for size limits
   * @param referenceElementId Starting element
   * @param constraints Optional override for shipping constraints
   */
  async proposeAssembly(
    referenceElementId: string,
    constraints?: ShippingConstraints
  ): Promise<AssemblyProposal | null> {
    console.log(`[AssemblyProposal] Proposing assembly around ${referenceElementId}`);
    
    this._isAnalyzing.set(true);

    try {
      // Get auto propose config
      const autoProposeConfig = this.configService.autoPropose();
      
      // Use config constraints if not overridden
      const effectiveConstraints: ShippingConstraints = constraints || {
        maxLength: autoProposeConfig.maxLength,
        maxWidth: autoProposeConfig.maxWidth,
        maxHeight: autoProposeConfig.maxHeight,
      };
      
      console.log(`[AssemblyProposal] Using config: direction=${autoProposeConfig.growthDirection}, maxElements=${autoProposeConfig.maxElements}, stopAtBranches=${autoProposeConfig.stopAtBranches}`);
      
      // Detect domain from reference element first
      const domain = await this.detectDomain([referenceElementId]);
      const rules = getRulesForDomain(domain);

      let selectedElementIds: string[];
      let stoppedReason: string = 'system boundary';

      // Choose selection method based on growth direction
      if (autoProposeConfig.growthDirection === 'bidirectional') {
        // Legacy bidirectional mode - grows in both directions
        console.log(`[AssemblyProposal] Using bidirectional selection`);
        const constrainedResult = await this.connectedSelection.selectToFitConstraints(
          [referenceElementId],
          effectiveConstraints
        );
        
        if (!constrainedResult.success || constrainedResult.totalSelected === 0) {
          return null;
        }

        selectedElementIds = this.connectedSelection.getChain();
        
        // Apply max elements limit from config
        if (selectedElementIds.length > autoProposeConfig.maxElements) {
          console.log(`[AssemblyProposal] Limiting to ${autoProposeConfig.maxElements} elements (was ${selectedElementIds.length})`);
          selectedElementIds = selectedElementIds.slice(0, autoProposeConfig.maxElements);
          this.connectedSelection.syncChainWithSelection(selectedElementIds);
          stoppedReason = 'element limit reached';
        } else if (constrainedResult.maxSizeReached) {
          stoppedReason = 'size limit reached';
        }
      } else {
        // Linear selection mode - grows in one direction only
        const direction = autoProposeConfig.growthDirection as 'forward' | 'backward' | 'auto';
        console.log(`[AssemblyProposal] Using linear selection (direction: ${direction}, stopAtBranches: ${autoProposeConfig.stopAtBranches})`);
        
        const linearResult = await this.connectedSelection.selectLinearRun(
          referenceElementId,
          direction,
          autoProposeConfig.maxElements,
          autoProposeConfig.stopAtBranches
        );
        
        if (!linearResult.success || linearResult.totalSelected === 0) {
          return null;
        }

        selectedElementIds = this.connectedSelection.getChain();
        stoppedReason = linearResult.message.includes('(') 
          ? linearResult.message.split('(')[1].replace(')', '')
          : 'end of run';
      }

      // Find natural break points if configured (for proposal metadata)
      let breakPoints: Array<{ elementId: string; rule: BreakPointRule }> = [];
      if (autoProposeConfig.respectBreakPoints) {
        breakPoints = await this.findBreakPoints(selectedElementIds, rules);
      }

      // Create proposal
      const proposal: AssemblyProposal = {
        id: `proposal-${Date.now()}`,
        suggestedName: this.generateName(domain, selectedElementIds.length),
        elementIds: selectedElementIds,
        dimensions: null, // Could calculate if needed
        breakReasons: {
          start: 'Start element',
          end: stoppedReason,
        },
        score: 0,
        warnings: this.generateWarnings(selectedElementIds, breakPoints),
        domain,
      };

      proposal.score = this.scoreProposal(proposal, effectiveConstraints);
      this._proposals.set([proposal]);
      
      return proposal;

    } finally {
      this._isAnalyzing.set(false);
    }
  }

  /**
   * Propose multiple assemblies for an entire system
   * @param systemElementIds All elements in the system
   * @param constraints Optional override for shipping constraints
   */
  async proposeAssembliesForSystem(
    systemElementIds: string[],
    constraints?: ShippingConstraints
  ): Promise<ProposalResult> {
    console.log(`[AssemblyProposal] Proposing assemblies for ${systemElementIds.length} elements`);
    
    this._isAnalyzing.set(true);

    try {
      if (systemElementIds.length === 0) {
        return {
          success: false,
          proposals: [],
          totalElements: 0,
          message: 'No elements provided',
        };
      }

      // Get auto propose config
      const autoProposeConfig = this.configService.autoPropose();
      
      // Use config constraints if not overridden
      const effectiveConstraints: ShippingConstraints = constraints || {
        maxLength: autoProposeConfig.maxLength,
        maxWidth: autoProposeConfig.maxWidth,
        maxHeight: autoProposeConfig.maxHeight,
      };

      // Detect domain
      const domain = await this.detectDomain(systemElementIds);
      const rules = getRulesForDomain(domain);

      // Find all break points in the system
      const breakPoints = await this.findBreakPoints(systemElementIds, rules);
      
      console.log(`[AssemblyProposal] Found ${breakPoints.length} break points`);

      // Split system into assemblies at break points
      const proposals = await this.splitAtBreakPoints(
        systemElementIds,
        breakPoints,
        effectiveConstraints,
        rules,
        domain
      );

      // Score and sort proposals
      const scoredProposals = proposals.map(p => ({
        ...p,
        score: this.scoreProposal(p, effectiveConstraints),
      })).sort((a, b) => b.score - a.score);

      this._proposals.set(scoredProposals);

      return {
        success: true,
        proposals: scoredProposals,
        totalElements: systemElementIds.length,
        message: `${scoredProposals.length} assemblies proposed`,
      };

    } finally {
      this._isAnalyzing.set(false);
    }
  }

  /**
   * Clear current proposals
   */
  clearProposals(): void {
    this._proposals.set([]);
  }

  // ============================================
  // PRIVATE METHODS
  // ============================================

  /**
   * Detect the domain (pipes/conduits/ducts) from element categories
   */
  private async detectDomain(elementIds: string[]): Promise<'pipes' | 'conduits' | 'ducts'> {
    // Use the selection service's category cache
    const categories = new Map<string, number>();
    
    for (const elementId of elementIds.slice(0, 10)) { // Sample first 10 elements
      // This is a simplified detection - in production would use actual cache
      const id = elementId.toLowerCase();
      if (id.includes('pipe') || id.includes('fitting')) {
        categories.set('pipes', (categories.get('pipes') || 0) + 1);
      } else if (id.includes('conduit') || id.includes('electrical')) {
        categories.set('conduits', (categories.get('conduits') || 0) + 1);
      } else if (id.includes('duct') || id.includes('hvac')) {
        categories.set('ducts', (categories.get('ducts') || 0) + 1);
      }
    }

    // Default to pipes if no clear winner
    let maxCount = 0;
    let domain: 'pipes' | 'conduits' | 'ducts' = 'pipes';
    
    for (const [d, count] of categories) {
      if (count > maxCount) {
        maxCount = count;
        domain = d as 'pipes' | 'conduits' | 'ducts';
      }
    }

    console.log(`[AssemblyProposal] Detected domain: ${domain}`);
    return domain;
  }

  /**
   * Find break points in a set of elements
   */
  private async findBreakPoints(
    elementIds: string[],
    rules: DomainRuleSet
  ): Promise<Array<{ elementId: string; rule: BreakPointRule }>> {
    const breakPoints: Array<{ elementId: string; rule: BreakPointRule }> = [];

    for (const elementId of elementIds) {
      // In production, would use actual category/type/family from cache
      // For now, using simplified detection based on element ID patterns
      const matchedRule = this.matchElementToRule(elementId, rules);
      
      if (matchedRule && !matchedRule.keepWithAssembly) {
        breakPoints.push({ elementId, rule: matchedRule });
      }
    }

    // Sort by priority (higher priority breaks first)
    breakPoints.sort((a, b) => a.rule.priority - b.rule.priority);

    return breakPoints;
  }

  /**
   * Match an element to a break point rule (simplified)
   */
  private matchElementToRule(elementId: string, rules: DomainRuleSet): BreakPointRule | null {
    const idLower = elementId.toLowerCase();
    
    for (const rule of rules.breakRules) {
      for (const keyword of rule.keywords) {
        if (idLower.includes(keyword.toLowerCase())) {
          return rule;
        }
      }
    }
    
    return null;
  }

  /**
   * Create a proposal that respects shipping constraints
   */
  private async createConstrainedProposal(
    referenceId: string,
    allElementIds: string[],
    breakPoints: Array<{ elementId: string; rule: BreakPointRule }>,
    constraints: ShippingConstraints,
    rules: DomainRuleSet,
    domain: 'pipes' | 'conduits' | 'ducts'
  ): Promise<AssemblyProposal> {
    // Use the constrained selection to get elements that fit
    const constrainedResult = await this.connectedSelection.selectToFitConstraints(
      [referenceId],
      constraints
    );

    const selectedIds = this.connectedSelection.getChain();

    // Find break reasons
    const startBreak = breakPoints.find(bp => bp.elementId === selectedIds[0]);
    const endBreak = breakPoints.find(bp => bp.elementId === selectedIds[selectedIds.length - 1]);

    const proposal: AssemblyProposal = {
      id: `proposal-${Date.now()}`,
      suggestedName: this.generateName(domain, selectedIds.length),
      elementIds: selectedIds,
      dimensions: constrainedResult.dimensions || null,
      breakReasons: {
        start: startBreak?.rule.description || 'System boundary',
        end: endBreak?.rule.description || (constrainedResult.maxSizeReached ? 'Size limit' : 'System boundary'),
      },
      score: 0, // Will be calculated
      warnings: this.generateWarnings(selectedIds, breakPoints),
      domain,
    };

    proposal.score = this.scoreProposal(proposal, constraints);

    return proposal;
  }

  /**
   * Split a system into multiple assemblies at break points
   */
  private async splitAtBreakPoints(
    elementIds: string[],
    breakPoints: Array<{ elementId: string; rule: BreakPointRule }>,
    constraints: ShippingConstraints,
    rules: DomainRuleSet,
    domain: 'pipes' | 'conduits' | 'ducts'
  ): Promise<AssemblyProposal[]> {
    const proposals: AssemblyProposal[] = [];
    const breakPointIds = new Set(breakPoints.map(bp => bp.elementId));
    const used = new Set<string>();

    // Group elements between break points
    let currentGroup: string[] = [];
    let groupStartReason = 'System start';

    for (let i = 0; i < elementIds.length; i++) {
      const elementId = elementIds[i];
      
      if (used.has(elementId)) continue;

      if (breakPointIds.has(elementId)) {
        // This is a break point
        if (currentGroup.length > 0) {
          // Save current group as proposal
          const breakPoint = breakPoints.find(bp => bp.elementId === elementId);
          proposals.push({
            id: `proposal-${Date.now()}-${proposals.length}`,
            suggestedName: this.generateName(domain, currentGroup.length, proposals.length + 1),
            elementIds: [...currentGroup],
            dimensions: null, // Would calculate in production
            breakReasons: {
              start: groupStartReason,
              end: breakPoint?.rule.description || 'Break point',
            },
            score: 0,
            warnings: [],
            domain,
          });
          currentGroup = [];
        }
        
        // Start new group after break point
        groupStartReason = breakPoints.find(bp => bp.elementId === elementId)?.rule.description || 'Break point';
        used.add(elementId);
      } else {
        currentGroup.push(elementId);
        used.add(elementId);
      }
    }

    // Don't forget the last group
    if (currentGroup.length > 0) {
      proposals.push({
        id: `proposal-${Date.now()}-${proposals.length}`,
        suggestedName: this.generateName(domain, currentGroup.length, proposals.length + 1),
        elementIds: [...currentGroup],
        dimensions: null,
        breakReasons: {
          start: groupStartReason,
          end: 'System end',
        },
        score: 0,
        warnings: [],
        domain,
      });
    }

    return proposals;
  }

  /**
   * Generate a suggested name for an assembly
   */
  private generateName(domain: 'pipes' | 'conduits' | 'ducts', elementCount: number, index?: number): string {
    const domainPrefix = {
      pipes: 'Pipe Spool',
      conduits: 'Conduit Assembly',
      ducts: 'Duct Section',
    }[domain];

    if (index !== undefined) {
      return `${domainPrefix} ${String.fromCharCode(64 + index)}`; // A, B, C, ...
    }
    
    return `${domainPrefix} (${elementCount} elements)`;
  }

  /**
   * Generate warnings for a proposal
   */
  private generateWarnings(
    elementIds: string[],
    breakPoints: Array<{ elementId: string; rule: BreakPointRule }>
  ): string[] {
    const warnings: string[] = [];

    // Check for valves included in assembly
    const valveBreaks = breakPoints.filter(bp => 
      bp.rule.type === 'valve' && elementIds.includes(bp.elementId)
    );
    if (valveBreaks.length > 0) {
      warnings.push('Contains valve - consider separating');
    }

    // Check for very small assemblies
    if (elementIds.length < 3) {
      warnings.push('Very small assembly - consider merging');
    }

    return warnings;
  }

  /**
   * Score a proposal based on various criteria
   */
  private scoreProposal(proposal: AssemblyProposal, constraints: ShippingConstraints): number {
    let score = 100; // Start at 100

    // Shipping efficiency (how well it uses space)
    if (proposal.dimensions) {
      const usedVolume = proposal.dimensions.length * proposal.dimensions.width * proposal.dimensions.height;
      const maxVolume = constraints.maxLength * constraints.maxWidth * constraints.maxHeight;
      const efficiency = usedVolume / maxVolume;
      
      // Ideal efficiency is 50-80%
      if (efficiency >= 0.5 && efficiency <= 0.8) {
        score += DEFAULT_SCORING.shippingEfficiency;
      } else if (efficiency < 0.3) {
        score += DEFAULT_SCORING.undersizedPenalty;
      }
    }

    // Logical grouping bonus
    if (proposal.breakReasons.start.includes('Flange') || proposal.breakReasons.end.includes('Flange')) {
      score += DEFAULT_SCORING.logicalGrouping * 0.5;
    }

    // Handleability (reasonable size)
    if (proposal.elementIds.length >= 5 && proposal.elementIds.length <= 25) {
      score += DEFAULT_SCORING.handleability;
    }

    // Warnings reduce score
    score -= proposal.warnings.length * 10;

    return Math.max(0, Math.min(100, score));
  }
}
