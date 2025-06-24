import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectionTypeComponent } from './connection-type.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ElectricalConnectionType } from '../../../../../data-access/src/lib/common.models';
import { signal } from '@angular/core';

describe('ConnectionTypeComponent', () => {
  let component: ConnectionTypeComponent;
  let fixture: ComponentFixture<ConnectionTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConnectionTypeComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit connection type when onClickConnectionType is called', () => {
    // Arrange
    const testConnectionType = ElectricalConnectionType.AcThreePhaseNeutral;
    const emitSpy = jest.spyOn(component.outConnectionType, 'emit');
    
    // Act
    component.onClickConnectionType(testConnectionType);
    
    // Assert
    expect(emitSpy).toHaveBeenCalledWith(testConnectionType);
    expect(emitSpy).toHaveBeenCalledTimes(1);
  });

  it('should return false if isInputEnabledSignal is undefined', () => {
    component.isInputEnabledSignal = undefined;

    expect(component.isInputEnabled).toBe(false);
  });

  it('should return true if isInputEnabledSignal returns true', () => {
    component.isInputEnabledSignal = signal(true);

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return false if isInputEnabledSignal returns false', () => {
    component.isInputEnabledSignal = signal(false);
    
    expect(component.isInputEnabled).toBe(false);
  });
});
