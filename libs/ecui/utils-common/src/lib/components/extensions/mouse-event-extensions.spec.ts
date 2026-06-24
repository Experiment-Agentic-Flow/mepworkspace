describe('MouseEvent.relativeTo', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should subtract element offsets from clientX and clientY when element has no offsetParent', () => {
    const event = new MouseEvent('click', { clientX: 100, clientY: 200 });
    const element = { offsetLeft: 20, offsetTop: 30, offsetParent: null } as unknown as HTMLElement;

    const result = event.relativeTo(element);

    expect(result).toEqual({ x: 80, y: 170 });
  });

  it('should accumulate offsets from the full offsetParent chain when multiple ancestors exist', () => {
    const event = new MouseEvent('click', { clientX: 100, clientY: 200 });
    const grandParent = { offsetLeft: 10, offsetTop: 10, offsetParent: null } as unknown as HTMLElement;
    const parent = { offsetLeft: 20, offsetTop: 30, offsetParent: grandParent } as unknown as HTMLElement;
    const element = { offsetLeft: 5, offsetTop: 5, offsetParent: parent } as unknown as HTMLElement;

    const result = event.relativeTo(element);

    expect(result).toEqual({ x: 65, y: 155 });
  });

  it('should return clientX and clientY unchanged when element has zero offsets and no offsetParent', () => {
    const event = new MouseEvent('click', { clientX: 50, clientY: 75 });
    const element = { offsetLeft: 0, offsetTop: 0, offsetParent: null } as unknown as HTMLElement;

    const result = event.relativeTo(element);

    expect(result).toEqual({ x: 50, y: 75 });
  });

  it('should return correct x and y values when element offsets are asymmetric', () => {
    const event = new MouseEvent('click', { clientX: 10, clientY: 10 });
    const element = { offsetLeft: 3, offsetTop: 7, offsetParent: null } as unknown as HTMLElement;

    const result = event.relativeTo(element);

    expect(result).toEqual({ x: 7, y: 3 });
    expect(typeof result.x).toBe('number');
    expect(typeof result.y).toBe('number');
  });
});
