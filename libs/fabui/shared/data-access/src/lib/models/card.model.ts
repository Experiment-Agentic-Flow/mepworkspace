/**
 * Card Model
 * Represents a card with various attributes for display
 */
export interface ICard {
  id: string;
  name: string;
  description: string;
  number: string;
  type?: string;
  generalContractor?: string;
  statusColor?: string;
  statusText?: string;
  priorityColor?: string;
  priorityText?: string;
  location?: string;
  materialType?: string;
  estimatedCompletion?: string;
  teamSize?: number;
  completion?: number;
  cardPhoto?: string;
  cardThumbnail?: string;
  tags?: string[];
  color?: string;
  action?: () => void;
  onCardClick?: () => void;
  onImageError?: (event: Event) => void;
  onImageLoad?: (event: Event) => void;
  onDataGridRowClick?: (data: any) => void;
}


export interface CardComponentInputs {
  cards: ICard[];
  cardRowClick: (event: any) => void;
  showEnhancedCards: boolean;
  viewMode: string;
  tableTitle: string;
}
