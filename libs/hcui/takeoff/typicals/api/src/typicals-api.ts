import { Observable } from 'rxjs';
import { TypicalDefinition } from '@hcworkspace/hcui/takeoff/typicals/model';

/**
 * `TypicalsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class TypicalsApi {
  isTypicalSuccessfullyCreated$: Observable<boolean>;
  isTypicalSuccessfullyUpdated$: Observable<boolean>;
  itemsSuccesfullyAddedToTypical$: Observable<boolean>;
  editTypicalSuccess$: Observable<{ typicalHeaderId: string }>;
  addItemsToTypicalSuccess$: Observable<{ typicalHeaderId: string }>;

  abstract getTypicalDefinition(estimateId: string, id: string): void;
  abstract getTypicalRowDetails(estimateId: string, id: string): Observable<TypicalDefinition>;
  abstract resetTypical(): void;
  abstract addItemsToTypical(typicalHeaderId: string, typicalDefinitionIds: string[]): void;
}
