import { applyShopToolbarRestrictions, isShopToolbarButtonBlocked } from './shop-toolbar-restrictions.utils';

function createToolbarButton(dataCy: string, iconName: string, label: string, hasPopup = false): HTMLElement {
  if (hasPopup) {
    const wrapper = document.createElement('div');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-cy', dataCy);
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-haspopup', 'true');
    const icon = document.createElement('modus-wc-icon');
    icon.setAttribute('name', iconName);
    btn.appendChild(icon);
    wrapper.appendChild(btn);
    return wrapper;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('data-cy', dataCy);
  btn.setAttribute('aria-label', label);
  const icon = document.createElement('modus-wc-icon');
  icon.setAttribute('name', iconName);
  btn.appendChild(icon);
  return btn;
}

describe('shop-toolbar-restrictions.utils', () => {
  it('should block hidden shop toolbar button ids', () => {
    expect(isShopToolbarButtonBlocked('clip-plane')).toBe(true);
    expect(isShopToolbarButtonBlocked('layout.multi-pane')).toBe(true);
    expect(isShopToolbarButtonBlocked('orbit')).toBe(false);
    expect(isShopToolbarButtonBlocked('measure.distance')).toBe(false);
  });

  it('should hide clip and visibility controls in the connect toolbar', () => {
    const toolbar = document.createElement('div');
    toolbar.className = 'connect-toolbar';

    const clipBtn = createToolbarButton('clip-plane', 'scissors', 'Clip Plane');
    const orbitBtn = createToolbarButton('orbit', 'orbit', 'Orbit (Left Mouse)');
    const layoutBtn = createToolbarButton('layout', 'view_grid', 'Layout', true);

    toolbar.append(clipBtn, orbitBtn, layoutBtn);
    document.body.appendChild(toolbar);

    expect(applyShopToolbarRestrictions(document.body)).toBe(true);
    expect((clipBtn as HTMLElement).style.display).toBe('none');
    expect((orbitBtn as HTMLElement).style.display).not.toBe('none');
    expect((layoutBtn as HTMLElement).style.display).toBe('none');

    toolbar.remove();
  });

  it('should hide divider spacers when adjacent toolbar groups are empty', () => {
    const toolbar = document.createElement('div');
    toolbar.className = 'connect-toolbar';

    const selectionGroup = document.createElement('div');
    selectionGroup.className = 'connect-toolbar-group';
    selectionGroup.appendChild(createToolbarButton('orbit', 'orbit', 'Orbit'));

    const divider = document.createElement('div');
    divider.style.width = '1px';
    divider.style.height = '1.25rem';

    const emptyGroup = document.createElement('div');
    emptyGroup.className = 'connect-toolbar-group';
    const hiddenClip = createToolbarButton('clip-plane', 'scissors', 'Clip Plane');
    emptyGroup.appendChild(hiddenClip);

    toolbar.append(selectionGroup, divider, emptyGroup);
    document.body.appendChild(toolbar);

    applyShopToolbarRestrictions(document.body);

    expect((divider as HTMLElement).style.display).toBe('none');
    expect((emptyGroup as HTMLElement).style.display).toBe('none');
    expect((selectionGroup.querySelector('button') as HTMLElement).style.display).not.toBe('none');

    toolbar.remove();
  });
});
