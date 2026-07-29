import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import {
  REBALANCE_THRESHOLD,
  computeBottomBoundaryOrderKey,
  computeMidpointOrderKey,
  computeTopBoundaryOrderKey,
  materializeSequentialBaseline,
  requiresRebalance,
} from './wbs-order-key.util';

function createNode(overrides: Partial<WbsNode>): WbsNode {
  return {
    id: 'id',
    nodeName: 'name',
    treeId: 'treeId',
    forestId: 'forestId',
    ...overrides,
  };
}

describe('wbs-order-key.util', () => {
  describe('computeMidpointOrderKey', () => {
    it('returns the average of the two neighbors', () => {
      expect(computeMidpointOrderKey(1, 2)).toBe(1.5);
    });
  });

  describe('computeTopBoundaryOrderKey', () => {
    it('returns half of the existing top orderKey', () => {
      expect(computeTopBoundaryOrderKey(2)).toBe(1);
    });
  });

  describe('computeBottomBoundaryOrderKey', () => {
    it('returns the existing bottom orderKey plus one', () => {
      expect(computeBottomBoundaryOrderKey(3)).toBe(4);
    });
  });

  describe('requiresRebalance', () => {
    it('returns true when the gap is below the threshold', () => {
      expect(requiresRebalance(1, 1 + REBALANCE_THRESHOLD / 2)).toBe(true);
    });

    it('returns false when the gap is above the threshold', () => {
      expect(requiresRebalance(1, 1.5)).toBe(false);
    });

    it('returns true when the gap is exactly zero', () => {
      expect(requiresRebalance(1, 1)).toBe(true);
    });
  });

  describe('materializeSequentialBaseline', () => {
    it('assigns sequential whole-number orderKeys in list order', () => {
      const nodes = [createNode({ id: '1' }), createNode({ id: '2' }), createNode({ id: '3' })];

      const result = materializeSequentialBaseline(nodes);

      expect(result.map((node) => node.orderKey)).toEqual([1, 2, 3]);
    });

    it('returns an empty array when given no nodes', () => {
      expect(materializeSequentialBaseline([])).toEqual([]);
    });
  });
});
