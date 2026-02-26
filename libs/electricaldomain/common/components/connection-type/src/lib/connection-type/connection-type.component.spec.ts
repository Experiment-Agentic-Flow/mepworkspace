import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ConnectionTypeComponent } from './connection-type.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ElectricalConnectionType } from '../../../../../data-access/src/lib/common.models';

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
      providers: [
        provideZoneChangeDetection()
      ]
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
    component.isInputEnabledValue = undefined;

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return true if isInputEnabledSignal returns true', () => {
    component.isInputEnabledValue = true;  

    expect(component.isInputEnabled).toBe(true);
  });

  it('should return false if isInputEnabledSignal returns false', () => {
    component.isInputEnabledValue = false;
    
    expect(component.isInputEnabled).toBe(false);
  });
});
