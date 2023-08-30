import { TestBed } from "@angular/core/testing";
import { FavoriteListsService } from "./favorite-lists.service";
import { FavoritesFolder } from "../models/favorites-folder";

describe('FavoriteListsService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [FavoriteListsService],
        });
    });

    it('should be created', () => {
        const favoriteListsService: FavoriteListsService = TestBed.inject(FavoriteListsService);
        expect(favoriteListsService).toBeTruthy();
    });

    describe('loadFolders', () => {
        it('should get folders for Mechanical Industry', () => {    
          const favoriteListsService: FavoriteListsService = TestBed.inject(FavoriteListsService);
    
          const result = [];
          favoriteListsService.loadFolders('Mechanical').subscribe((res) => result.push(res));
    
          expect(result.length).toEqual(8);
        });
      });

      it('should get folders for Electrical Industry', () => {    
        const favoriteListsService: FavoriteListsService = TestBed.inject(FavoriteListsService);
  
        const result = [];
        favoriteListsService.loadFolders('Electrical').subscribe((res) => result.push(res));
  
        expect(result.length).toEqual(8);
      });
    });
});