import { Observable } from 'rxjs';

/**
 * `TypicalsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class TypicalsApi {
  isTypicalSuccessfullyCreated$: Observable<boolean>;
  isTypicalSuccessfullyUpdated$: Observable<boolean>;
  itemsSuccesfullyAddedToTypical$: Observable<boolean>;
  abstract getTypicalDefinition(estimateId: string, id: string): void;
  abstract resetTypical(): void;
}
