/**
 * Fabrication Rules
 * 
 * Domain-specific rules for identifying natural assembly break points
 * based on industry best practices for MEP fabrication.
 */

/**
 * Types of break points for assembly boundaries
 */
export type BreakPointType = 
  | 'flange'
  | 'valve'
  | 'equipment'
  | 'union'
  | 'reducer'
  | 'junctionBox'
  | 'panel'
  | 'pullElbow'
  | 'coupling'
  | 'accessDoor'
  | 'flexConnection'
  | 'flangedJoint'
  | 'transition'
  | 'sizeChange';

/**
 * Break point priority (lower number = higher priority)
 */
export type BreakPriority = 1 | 2 | 3 | 4 | 5;

/**
 * A rule for identifying break points
 */
export interface BreakPointRule {
  type: BreakPointType;
  priority: BreakPriority;
  description: string;
  /** Keywords to search in category/type/family names */
  keywords: string[];
  /** Whether this element should be kept with the assembly (not broken at) */
  keepWithAssembly: boolean;
}

/**
 * Domain-specific rule sets
 */
export interface DomainRuleSet {
  domain: 'pipes' | 'conduits' | 'ducts';
  displayName: string;
  breakRules: BreakPointRule[];
  /** Keywords for elements that should be kept together */
  keepTogetherKeywords: string[][];
}

/**
 * Pipe fabrication rules
 * Based on industry practices for piping spool fabrication
 */
export const PIPE_RULES: DomainRuleSet = {
  domain: 'pipes',
  displayName: 'Piping',
  breakRules: [
    {
      type: 'flange',
      priority: 1,
      description: 'Field-bolted connection point',
      keywords: ['flange', 'flanged'],
      keepWithAssembly: false,
    },
    {
      type: 'valve',
      priority: 2,
      description: 'Replaceable/maintainable component',
      keywords: ['valve', 'gate valve', 'ball valve', 'check valve', 'butterfly', 'control valve'],
      keepWithAssembly: false,
    },
    {
      type: 'equipment',
      priority: 2,
      description: 'Separate fabrication item',
      keywords: ['pump', 'tank', 'vessel', 'boiler', 'chiller', 'heat exchanger', 'equipment'],
      keepWithAssembly: false,
    },
    {
      type: 'union',
      priority: 3,
      description: 'Designed break point',
      keywords: ['union'],
      keepWithAssembly: false,
    },
    {
      type: 'reducer',
      priority: 4,
      description: 'Size change point',
      keywords: ['reducer', 'reducing'],
      keepWithAssembly: true, // Keep with smaller pipe
    },
  ],
  keepTogetherKeywords: [
    ['elbow', 'pipe'], // Keep elbows with adjacent pipes
    ['tee', 'pipe'],   // Keep tees with connected pipes (short branches)
    ['coupling', 'pipe'],
  ],
};

/**
 * Electrical conduit fabrication rules
 * Based on NEC requirements and prefab best practices
 */
export const CONDUIT_RULES: DomainRuleSet = {
  domain: 'conduits',
  displayName: 'Electrical Conduits',
  breakRules: [
    {
      type: 'junctionBox',
      priority: 1,
      description: 'Code-required pull point',
      keywords: ['junction box', 'pull box', 'j-box', 'jbox'],
      keepWithAssembly: false,
    },
    {
      type: 'panel',
      priority: 1,
      description: 'Separate installation',
      keywords: ['panel', 'panelboard', 'switchboard', 'mcc', 'disconnect'],
      keepWithAssembly: false,
    },
    {
      type: 'pullElbow',
      priority: 2,
      description: 'Code pull point',
      keywords: ['pull elbow', 'lb', 'lr', 'll', 'condulet'],
      keepWithAssembly: false,
    },
    {
      type: 'coupling',
      priority: 3,
      description: 'Threaded connection point',
      keywords: ['coupling', 'connector'],
      keepWithAssembly: true, // Keep coupling with conduit
    },
  ],
  keepTogetherKeywords: [
    ['bend', 'conduit'],      // Keep bends with conduits
    ['elbow', 'conduit'],     // Keep elbows with conduits
    ['offset', 'conduit'],    // Keep offsets together
  ],
};

/**
 * HVAC duct fabrication rules
 * Based on SMACNA standards and prefab practices
 */
export const DUCT_RULES: DomainRuleSet = {
  domain: 'ducts',
  displayName: 'HVAC Ducts',
  breakRules: [
    {
      type: 'equipment',
      priority: 1,
      description: 'Separate installation',
      keywords: ['ahu', 'air handler', 'vav', 'fcu', 'fan coil', 'fan', 'diffuser', 'grille'],
      keepWithAssembly: false,
    },
    {
      type: 'flexConnection',
      priority: 2,
      description: 'Vibration isolation joint',
      keywords: ['flex', 'flexible', 'canvas', 'isolation'],
      keepWithAssembly: false,
    },
    {
      type: 'accessDoor',
      priority: 2,
      description: 'Maintenance access point',
      keywords: ['access door', 'access panel', 'inspection'],
      keepWithAssembly: false,
    },
    {
      type: 'flangedJoint',
      priority: 3,
      description: 'Bolted connection',
      keywords: ['flange', 'flanged'],
      keepWithAssembly: false,
    },
    {
      type: 'transition',
      priority: 4,
      description: 'Size/shape change',
      keywords: ['transition', 'reducer', 'offset'],
      keepWithAssembly: true, // Keep with larger duct
    },
  ],
  keepTogetherKeywords: [
    ['elbow', 'duct'],
    ['tee', 'duct'],
    ['takeoff', 'duct'],
    ['damper', 'takeoff'], // Keep damper with branch takeoff
  ],
};

/**
 * Get the rule set for a specific domain
 */
export function getRulesForDomain(domain: 'pipes' | 'conduits' | 'ducts'): DomainRuleSet {
  switch (domain) {
    case 'pipes':
      return PIPE_RULES;
    case 'conduits':
      return CONDUIT_RULES;
    case 'ducts':
      return DUCT_RULES;
    default:
      return PIPE_RULES; // Default to pipes
  }
}

/**
 * Check if an element matches any break point rules
 * @param category Element category
 * @param typeName Element type name
 * @param familyName Element family name
 * @param rules Domain-specific rules
 * @returns Matching rule or null
 */
export function findMatchingBreakRule(
  category: string | undefined,
  typeName: string | undefined,
  familyName: string | undefined,
  rules: DomainRuleSet
): BreakPointRule | null {
  const searchText = `${category || ''} ${typeName || ''} ${familyName || ''}`.toLowerCase();
  
  // Sort rules by priority (lower = higher priority)
  const sortedRules = [...rules.breakRules].sort((a, b) => a.priority - b.priority);
  
  for (const rule of sortedRules) {
    for (const keyword of rule.keywords) {
      if (searchText.includes(keyword.toLowerCase())) {
        return rule;
      }
    }
  }
  
  return null;
}

/**
 * Check if two elements should be kept together
 */
export function shouldKeepTogether(
  element1Text: string,
  element2Text: string,
  rules: DomainRuleSet
): boolean {
  const text1 = element1Text.toLowerCase();
  const text2 = element2Text.toLowerCase();
  
  for (const [keyword1, keyword2] of rules.keepTogetherKeywords) {
    if (
      (text1.includes(keyword1) && text2.includes(keyword2)) ||
      (text1.includes(keyword2) && text2.includes(keyword1))
    ) {
      return true;
    }
  }
  
  return false;
}
