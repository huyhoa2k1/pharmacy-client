export type SiteImageSlot =
  | 'HERO_BACKGROUND'
  | 'HERO_SLIDES'
  | 'FLASH_SALE_BANNER'
  | 'BEST_SELLER_BANNER'

export type ISiteImages = Record<SiteImageSlot, string[]>
