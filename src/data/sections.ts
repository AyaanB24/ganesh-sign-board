import { media } from './media'

export const isDev = import.meta.env.DEV
/** The Our Work section shows when reels exist (always visible in dev so the layout can be previewed). */
export const showWork = media.reels.length > 0 || isDev
