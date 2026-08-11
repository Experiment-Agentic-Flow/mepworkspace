import { ComponentFixture, TestBed } from '@angular/core/testing';

jest.mock('@trimble-oss/moduswebcomponents-angular', () => ({
  ModusWcIcon: class ModusWcIconMock {},
  ModusWcDropdownMenu: class ModusWcDropdownMenuMock {},
}));

import { FabuiDropdownListSortComponent, IFabuiSortField, IFabuiSortStateItem } from './dropdown-list-sort.component';
import { featureScopeFactory, featureTranslationImporter } from '../../transloco.scope';

describe('FabuiDropdownListSortComponent', () => {
  let component: FabuiDropdownListSortComponent;
  let fixture: ComponentFixture<FabuiDropdownListSortComponent>;

  beforeEach(async () => {
    TestBed.overrideComponent(FabuiDropdownListSortComponent, {
      set: { imports: [], providers: [], template: '' },
    });

    await TestBed.configureTestingModule({}).compileComponents();

    fixture = TestBed.createComponent(FabuiDropdownListSortComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should sync valid state from input', () => {
    const fields: IFabuiSortField[] = [
      { key: 'name', label: 'Name' },
      { key: 'date', label: 'Date' },
    ];
    const state: IFabuiSortStateItem[] = [
      { key: 'name', direction: 'asc' },
      { key: 'unknown', direction: 'desc' },
    ];

    fixture.componentRef.setInput('fields', fields);
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();

    expect(component.isActive('name', 'asc')).toBe(true);
    expect(component.isActive('name', 'desc')).toBe(false);
    expect(component.isActive('unknown', 'desc')).toBe(false);
  });

  it('should emit current state in field order on interaction', () => {
    const emitSpy = jest.spyOn(component.stateChange, 'emit');
    const fields: IFabuiSortField[] = [
      { key: 'name', label: 'Name' },
      { key: 'date', label: 'Date' },
    ];

    fixture.componentRef.setInput('fields', fields);
    fixture.detectChanges();

    component.onDirectionSelect('date', 'desc');
    expect(emitSpy).toHaveBeenLastCalledWith([{ key: 'date', direction: 'desc' }]);

    component.onDirectionSelect('name', 'asc');
    expect(emitSpy).toHaveBeenLastCalledWith([
      { key: 'name', direction: 'asc' },
      { key: 'date', direction: 'desc' },
    ]);
  });

  it('should behave like radio for a field', () => {
    const emitSpy = jest.spyOn(component.stateChange, 'emit');

    fixture.componentRef.setInput('fields', [{ key: 'name', label: 'Name' }]);
    fixture.detectChanges();

    component.onDirectionSelect('name', 'asc');
    expect(component.isActive('name', 'asc')).toBe(true);
    expect(component.isActive('name', 'desc')).toBe(false);

    component.onDirectionSelect('name', 'desc');
    expect(component.isActive('name', 'asc')).toBe(false);
    expect(component.isActive('name', 'desc')).toBe(true);
    expect(emitSpy).toHaveBeenCalledTimes(2);
  });

  it('should clear field state if selecting same active value', () => {
    const emitSpy = jest.spyOn(component.stateChange, 'emit');

    fixture.componentRef.setInput('fields', [{ key: 'name', label: 'Name' }]);
    fixture.componentRef.setInput('state', [{ key: 'name', direction: 'asc' }]);
    fixture.detectChanges();

    component.onDirectionSelect('name', 'asc');

    expect(component.isActive('name', 'asc')).toBe(false);
    expect(emitSpy).toHaveBeenCalledWith([]);
  });

  it('should ignore interaction for unknown fields', () => {
    const emitSpy = jest.spyOn(component.stateChange, 'emit');

    fixture.componentRef.setInput('fields', [{ key: 'name', label: 'Name' }]);
    fixture.detectChanges();

    component.onDirectionSelect('other', 'asc');

    expect(emitSpy).not.toHaveBeenCalled();
    expect(component.isActive('other', 'asc')).toBe(false);
  });

  it('should expose state through input signal', () => {
    const state: IFabuiSortStateItem[] = [{ key: 'name', direction: 'desc' }];

    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();

    expect(component.state()).toEqual(state);
  });

  it('should resync active values when fields input changes', () => {
    fixture.componentRef.setInput('fields', [{ key: 'name', label: 'Name' }]);
    fixture.componentRef.setInput('state', [{ key: 'name', direction: 'asc' }]);
    fixture.detectChanges();

    expect(component.isActive('name', 'asc')).toBe(true);

    fixture.componentRef.setInput('fields', []);
    fixture.detectChanges();

    expect(component.isActive('name', 'asc')).toBe(false);
  });

  it('should clear active state when input state is null', () => {
    fixture.componentRef.setInput('fields', [{ key: 'name', label: 'Name' }]);
    fixture.componentRef.setInput('state', [{ key: 'name', direction: 'asc' }]);
    fixture.detectChanges();

    expect(component.isActive('name', 'asc')).toBe(true);

    fixture.componentRef.setInput('state', null);
    fixture.detectChanges();

    expect(component.isActive('name', 'asc')).toBe(false);
  });

  it('should expose transloco scope factory and importer', () => {
    const provider = featureScopeFactory();
    const importPromise = featureTranslationImporter('en', 'sharedUI');
    void importPromise.catch(() => undefined);

    expect(provider).toBeTruthy();
    expect(importPromise).toBeInstanceOf(Promise);
  });
});
