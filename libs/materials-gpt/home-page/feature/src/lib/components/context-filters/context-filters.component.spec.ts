import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ContextFiltersComponent } from './context-filters.component';
import { By } from '@angular/platform-browser';
import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

describe('ContextFiltersComponent', () => {
  let component: ContextFiltersComponent;
  let fixture: ComponentFixture<ContextFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContextFiltersComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ContextFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all chips', () => {
    const chipEls = fixture.debugElement.queryAll(By.css('.chip'));
    expect(chipEls.length).toBe(component.chips.length);
    expect(chipEls.map((el) => el.nativeElement.textContent.trim())).toEqual(component.chips.map((c) => c.label));
  });

  it('should emit contextSelected and set selectedValue when chip is clicked', () => {
    jest.spyOn(component.contextSelected, 'emit');
    const chipEls = fixture.debugElement.queryAll(By.css('.chip'));
    chipEls[0].nativeElement.click();
    fixture.detectChanges();
    expect(component.selectedValue).toBe(component.chips[0].value);
    expect(component.contextSelected.emit).toHaveBeenCalledWith(component.chips[0].value);
  });

  it('should add selected class to the selected chip', () => {
    component.selectContext(component.chips[2]);
    fixture.detectChanges();
    const chipEls = fixture.debugElement.queryAll(By.css('.chip'));
    expect(chipEls[2].nativeElement.classList).toContain('selected');
  });

  it('should emit DocumentType.AllData for All Data chip', () => {
    jest.spyOn(component.contextSelected, 'emit');
    const allDataChip = component.chips.find((c) => c.value === DocumentType.AllData);
    component.selectContext(allDataChip!);
    fixture.detectChanges();
    expect(component.selectedValue).toBe(DocumentType.AllData);
    expect(component.contextSelected.emit).toHaveBeenCalledWith(DocumentType.AllData);
  });

  it('should emit selected context on init', () => {
    const emitSpy = jest.spyOn(component.contextSelected, 'emit');
    component.ngOnInit();
    expect(emitSpy).toHaveBeenCalledWith(DocumentType.AllData);
  });
});
