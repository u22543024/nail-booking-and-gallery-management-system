export interface Gallery {
  galleryID: number;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
  createdDate: string;
  createdBy: string;
  modifiedDate?: string | null;
  modifiedBy?: string | null;
}
