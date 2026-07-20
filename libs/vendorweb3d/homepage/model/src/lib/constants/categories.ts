import { CategoriesData } from '../models/category.model';
export const categoriesMockData: CategoriesData = {
  itemCount: 8,
  totalPages: 1,
  totalItems: 8,
  pageNumber: 1,
  pageSize: 8,
  items: [
    {
      id: 1,
      name: 'Accessories',
      image: '/assets/images/categories/accessories.png',
    },
    {
      id: 2,
      name: 'Cable Trays',
      image: '/assets/images/categories/cable-trays.png',
    },
    {
      id: 3,
      name: 'Conduit',
      image: '/assets/images/categories/conduit.png',
    },
    {
      id: 4,
      name: 'Conduit Fittings',
      image: '/assets/images/categories/conduit-fittings.png',
    },
    {
      id: 5,
      name: 'Customs',
      image: '/assets/images/categories/custom.png',
    },
    {
      id: 6,
      name: 'Drainage Fittings',
      image: '/assets/images/categories/drainage-fittings.png',
    },
    {
      id: 7,
      name: 'Equipment',
      image: '/assets/images/categories/equipment.png',
    },
    {
      id: 8,
      name: 'Hangers',
      image: '/assets/images/categories/hangers.png',
    },
  ],
};

export const categoriesTitleText = 'Browse All Categories';
export const categoriesTitleIcon = '/assets/images/icons/view-grid.svg';
export const categoriesLinkText = 'Review All';
export const categoriesLinkIcon = '/assets/images/icons/arrow-narrow-right.svg';
