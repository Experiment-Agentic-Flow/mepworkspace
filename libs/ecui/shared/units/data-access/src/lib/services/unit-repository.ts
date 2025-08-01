import { inject, Injectable } from '@angular/core';
import { Observable, Subject, of } from 'rxjs';
import { map, first } from 'rxjs/operators';
import { UnitService } from './units.service';
import { RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { UnitDto } from '../models/dto/unit-dto';
import { UnitBase, UnitWithCode } from '../models/unitwithcode';
import { UnitTypeDto } from '../models/dto/unittype';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root'
})
export class UnitRepository {
  private _unitService = inject(UnitService);
  private translation = inject(TranslocoService);

  private static _keyField = FieldPath.nameof<UnitWithCode>('code');
  private _repositoryByKey: RepositoryByKey<UnitWithCode>;
  private _getFormulaSubject: Subject<UnitWithCode>;
  private _unitTypeDisplayNameNumber: string;
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor() {
    this.translationLanguageChanged = new TranslationLanguageChanged(this.translation, () => this.languageChanged());
    this.languageChanged();
  }

  languageChanged() {
    this._unitTypeDisplayNameNumber = this.translation.translate("units.unitType.number") ?? "Number";
    if (this._repositoryByKey) {
      const blankUnit = this._repositoryByKey.getByKey("");
      if (blankUnit?.unitBase) {
        blankUnit.unitBase.unitTypeDisplayName = this._unitTypeDisplayNameNumber;
      }
    }
  }

  public getBaseLengthUnit(): string {
    //TODO: figure out the base unit, should be feet or meters 
    return "ft";
  }

  public getBaseAreaUnit(): string  {
    //TODO: figure out the base unit, should be square feet or square meters 
    return "sqft"
  }

  static loadFromUnitsAndTypes(unitDtos: UnitDto[], unitTypes: UnitTypeDto[], unitTypeDisplayNameNumber: string): RepositoryByKey<UnitWithCode> {
    const repositoryByKey = new RepositoryByKey<UnitWithCode>(UnitRepository._keyField);

    unitDtos.forEach(u => UnitRepository.addUnitDto(repositoryByKey, u, unitTypes));

    // add a special blank-code unit
    const unitWithCodeBlank = UnitRepository.createBlankCodeUnit(unitTypeDisplayNameNumber);
    repositoryByKey.addByKey(unitWithCodeBlank, "");

    return repositoryByKey;
  }

  private static createBlankCodeUnit(unitTypeDisplayNameNumber: string): UnitWithCode {
    const unitTypeDefinitionNumber = "";
    const unitBaseBlank = new UnitBase("", unitTypeDisplayNameNumber, unitTypeDefinitionNumber, 1, 1);
    const unitWithCodeBlank = new UnitWithCode("", unitBaseBlank);

    return unitWithCodeBlank;
  }

  private static addUnitDto(
    repositoryByKey: RepositoryByKey<UnitWithCode>,
    unitDto: UnitDto,
    unitTypes: UnitTypeDto[]
  ) {
    const unitBase = UnitBase.createUnitBase(unitDto, unitTypes);
    const unitCode = unitDto.code.trim();
    if (unitCode) {
      const unitWithCode = new UnitWithCode(unitCode, unitBase);
      repositoryByKey.addByKey(unitWithCode, unitCode);
    }

    if (unitDto.aliasCodes) {
      const codes = unitDto.aliasCodes.split(',');
      codes.forEach(element => {
        const aliasCode = element.trim();
        if (aliasCode) {
          const unitByAliasCode = new UnitWithCode(aliasCode, unitBase);
          repositoryByKey.addByKey(unitByAliasCode, aliasCode);
        }
      });
    }
  }

  getRepositoryByKey(): RepositoryByKey<UnitWithCode> { return this._repositoryByKey; } 
  
  get repositoryCount(): number {
    return this._repositoryByKey ? this._repositoryByKey.length : 0;
  }

  public reset(): boolean {
    const existed = this._repositoryByKey !== undefined;
    delete this._repositoryByKey;
    this._repositoryByKey = undefined;
    return existed;
  }
  
  public getUnits(): Observable<UnitWithCode[]> {
    if (this._repositoryByKey) {
      return of(this._repositoryByKey.getAll());
    }

    const loadAndCopyToRepository = map((value: UnitOfMeasureAndMetadata) => {
      const unitDtos = value?.uom ?? [];
      const unitTypes = value?.unitType ?? [];
      const repositoryByKey = UnitRepository.createUnitRepositoryByKey(unitDtos, unitTypes, this._unitTypeDisplayNameNumber);

      this._repositoryByKey = repositoryByKey;
      return repositoryByKey.getAll();
    });

    return loadAndCopyToRepository(this._unitService.getUnitsMetaData()).pipe(first());
  }

  public getByKey(unitCode: string): Observable<UnitWithCode> {
    if (this._repositoryByKey) {
      const alreadyLoaded = this._repositoryByKey.getByKey(unitCode);

      if (alreadyLoaded) {
        return of(alreadyLoaded);
      }
    }

    if (!this._unitService) 
        return of(undefined);

    if (this._getFormulaSubject) 
        return this._getFormulaSubject.asObservable();

    this._getFormulaSubject = new Subject<UnitWithCode>();

    this.getUnits().subscribe(unused => {
      const found = this._repositoryByKey.getByKey(unitCode);

      this._getFormulaSubject.next(found);
    });

    return this._getFormulaSubject.asObservable();
  }

  public static createUnitRepositoryByKey(unitDtos: UnitDto[], unitTypes?: UnitTypeDto[], unitTypeDisplayNameNumber = "Number"): RepositoryByKey<UnitWithCode> {
    const repositoryByKey = new RepositoryByKey<UnitWithCode>(UnitRepository._keyField);
    
    if (unitTypes)
        unitTypes.forEach(ut => UnitTypeDto.transitionRepair(ut));
    
    unitDtos.forEach(unitDto => {
      UnitDto.transitionRepair(unitDto, unitDtos, unitTypes);
      UnitRepository.addUnitDto(repositoryByKey, unitDto, unitTypes);
    });

    const unitWithCodeBlank = UnitRepository.createBlankCodeUnit(unitTypeDisplayNameNumber);
    repositoryByKey.addByKey(unitWithCodeBlank, "");

    return repositoryByKey;    
  }

  public doUnitConversion(value: number, fromUnit: string, toUnit: string): number {
    let result: number;

    result = value;
    if (value != undefined && fromUnit !== toUnit) {
      const unitWithCodeFrom = this._repositoryByKey.getByKey(fromUnit);
      const unitWithCodeTo = this._repositoryByKey.getByKey(toUnit);

      console.log(`Converting ${value} from ${fromUnit} to ${toUnit}`);
      console.log(`From unit:`, unitWithCodeFrom);
      console.log(`To unit:`, unitWithCodeTo);

      if (UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo)) {
        console.log(`Units are convertible.`);
        result = UnitWithCode.convertTo(value, unitWithCodeFrom, unitWithCodeTo);
      } else {
        console.warn(`Units are not convertible: ${fromUnit} to ${toUnit}`);
        // TODO: display an error to the user
        result = undefined;
      }
    }

    return result;
  }
}
