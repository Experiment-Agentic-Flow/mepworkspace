import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import {
  REBALANCE_THRESHOLD,
  computeBottomBoundaryOrderKey,
  computeMidpointOrderKey,
  computeTopBoundaryOrderKey,
  materializeSequentialBaseline,
  requiresRebalance,
  sortNodesByOrderKey,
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
  describe('sortNodesByOrderKey', () => {
    it('sorts nodes with an orderKey ascending', () => {
      const nodes = [
        createNode({ id: '1', nodeName: 'zzz', orderKey: 2 }),
        createNode({ id: '2', nodeName: 'aaa', orderKey: 1 }),
      ];

      const result = sortNodesByOrderKey(nodes);

      expect(result.map((node) => node.id)).toEqual(['2', '1']);
    });

    it('places nodes without an orderKey after nodes with an orderKey', () => {
      const nodes = [
        createNode({ id: '1', nodeName: 'aaa' }),
        createNode({ id: '2', nodeName: 'zzz', orderKey: 1 }),
      ];

      const result = sortNodesByOrderKey(nodes);

      expect(result.map((node) => node.id)).toEqual(['2', '1']);
    });

    it('natural-sorts nodes without an orderKey by nodeName (AC5 fallback)', () => {
      const nodes = [
        createNode({ id: '1', nodeName: 'tree 11' }),
        createNode({ id: '2', nodeName: '1 tree' }),
        createNode({ id: '3', nodeName: 'tree 20' }),
      ];

      const result = sortNodesByOrderKey(nodes);

      expect(result.map((node) => node.id)).toEqual(['2', '1', '3']);
    });

    it('returns an empty array when given no nodes', () => {
      expect(sortNodesByOrderKey([])).toEqual([]);
    });
  });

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
