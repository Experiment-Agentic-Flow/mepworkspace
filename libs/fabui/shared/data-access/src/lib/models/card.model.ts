/**
 * Card Model
 * Represents a card with various attributes for display
 */
export interface ICard {
  id: string;
  name: string;
  actualCompletion?: Date | string;
  cardPhoto?: string;
  cardThumbnail?: string;
  color?: string;
  completion?: number;
  description?: string;
  estimatedCompletion?: Date | string;
  generalContractor?: string;
  location?: string;
  materialType?: string;
  number?: string;
  priorityColor?: string;
  priorityText?: string;
  statusColor?: string;
  statusText?: string;
  tags?: string[];
  teamSize?: number;
  type?: string;
  onCardClick?: () => void;
  onDataGridRowClick?: (data: any) => void;
  onImageError?: (event: Event) => void;
  onImageLoad?: (event: Event) => void;
}
