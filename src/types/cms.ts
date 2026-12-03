export interface ImageAsset {
  src: string;
  alt: string;
}

export interface LoaderCardItem extends ImageAsset {
  title: string;
}

export interface EthosPhotoItem extends ImageAsset {
  itemClass: string;
  parallaxStart: string;
  parallaxEnd: string;
  wrapperClass: string;
  wrapperVariant: string;
}

export interface ValueCornerImage extends ImageAsset {
  cornerClass: string;
}

export interface ValueItem {
  name: string;
  statement: string;
  images: ValueCornerImage[];
}

export interface TarotCardItem extends ImageAsset {
  index: number;
  title: string;
  meta: string;
}

export interface LoveReviewItem {
  reviewer: string;
  quote: string;
  photoSrc: string;
  photoAlt: string;
  ornamentSrc: string;
}

export interface SelectedWorkItem {
  title: string;
  image: string;
  alt: string;
  artistName: string;
  artistHref: string;
  artistAvatar: string;
  style: string;
}

export interface MiniWallItem extends ImageAsset {
  title: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  answerHtml: string;
}

export interface Artist {
  slug: string;
  name: string;
  firstName: string;
  lastName: string;
  number: number;
  accentColor: string;
  styles: string[];
  shortStyles: string;
  avatar: string;
  portrait: string;
  portraitAlt: string;
  cardImage: string;
  cardAlt: string;
  instagramHandle: string;
  instagramUrl: string;
  aboutParagraphs: string[];
  quote: string;
  layeredSliderImages: string[];
  miniWall: MiniWallItem[];
  reviews: LoveReviewItem[];
  nextOrder: string[];
}

export interface TattooStyle {
  slug: string;
  name: string;
  number: number;
  traits: string[];
  artistAvatars: ImageAsset[];
  previewImages: ImageAsset[];
  fanImages: string[];
  orbitImages: ImageAsset[];
  aboutEyebrow: string;
  aboutParagraphs: string[];
  quote: string;
  miniWall: MiniWallItem[];
  artistSlugs: string[];
  loveReviews: LoveReviewItem[];
  selectedWork: SelectedWorkItem[];
  nextOrder: string[];
}

export interface GalleryArtwork {
  title: string;
  artist: string;
  artistSlug: string;
  artistAvatar: string;
  style: string;
  bodyPart: string;
  image: string;
  ratio: number;
  alt: string;
}

export interface LegalDocument {
  updated: string;
  title: string;
  titleHtml: string;
  html: string;
}
