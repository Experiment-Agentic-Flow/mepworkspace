import {
  createMockActiveTakeoff,
  createMockDrawing,
  createMockMappedLineItem,
  createPartialLineItem,
} from './test-fixtures';

describe('generate-lineitem test fixtures', () => {
  const estimateId = 'EST_1234';

  it('createMockMappedLineItem should use selected drawing id when estimateLineItem.drawingId is undefined', () => {
    const activeTakeoff = createMockActiveTakeoff();
    const drawing = createMockDrawing({ id: 'draw_123' });
    const partialLineItem = createPartialLineItem();

    const result = createMockMappedLineItem(activeTakeoff, drawing, estimateId, partialLineItem);

    expect(result.drawingId).toBe('draw_123');
  });

  it('createMockMappedLineItem should preserve explicit null drawingId from estimateLineItem', () => {
    const activeTakeoff = createMockActiveTakeoff();
    const drawing = createMockDrawing({ id: 'draw_123' });
    const partialLineItem = createPartialLineItem({ drawingId: null as any });

    const result = createMockMappedLineItem(activeTakeoff, drawing, estimateId, partialLineItem);

    expect(result.drawingId).toBeNull();
  });

  it('createMockMappedLineItem should fallback drawingId to null when drawing is not provided', () => {
    const activeTakeoff = createMockActiveTakeoff();
    const partialLineItem = createPartialLineItem();

    const result = createMockMappedLineItem(activeTakeoff, null as any, estimateId, partialLineItem);

    expect(result.drawingId).toBeNull();
  });
});
