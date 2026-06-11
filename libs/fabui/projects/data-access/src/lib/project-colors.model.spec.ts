import { describe, expect, it } from '@jest/globals';
import { getProjectColorByHex, getProjectColorById, getProjectColors } from '@hcworkspace/fabui/projects/models';

describe('project-colors.model', () => {
  it('should expose FAB-134 palette in expected order', () => {
    const colors = getProjectColors();

    expect(colors).toHaveLength(20);
    expect(colors[0]).toEqual({ id: 'crimson', hex: '#E6194B', name: 'Crimson' });
    expect(colors[1]).toEqual({ id: 'green', hex: '#2E7D32', name: 'Green' });
    expect(colors[19]).toEqual({ id: 'grey', hex: '#707070', name: 'Grey' });
  });

  it('should return a color by hex regardless of hex casing', () => {
    expect(getProjectColorByHex('#e6194b')).toEqual({ id: 'crimson', hex: '#E6194B', name: 'Crimson' });
    expect(getProjectColorByHex('#707070')).toEqual({ id: 'grey', hex: '#707070', name: 'Grey' });
  });

  it('should return a color by id for new FAB-134 palette entries', () => {
    expect(getProjectColorById('lavender')).toEqual({ id: 'lavender', hex: '#DCBEFF', name: 'Lavender' });
    expect(getProjectColorById('navy')).toEqual({ id: 'navy', hex: '#000075', name: 'Navy' });
  });
});
