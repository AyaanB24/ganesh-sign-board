import type { Bilingual } from '../i18n/types'

/**
 * Single source of truth for business information.
 * Only verified details are filled in. Leave a value empty ('') to hide it on the site.
 */
export const business = {
  brand: {
    short: { mr: 'गणेश', en: 'Ganesh' } as Bilingual,
    full: { mr: 'गणेश आर्ट', en: 'Ganesh Art' } as Bilingual,
    tagline: { mr: 'साईन बोर्ड, इस्लामपूर', en: 'Sign Board, Islampur' } as Bilingual,
  },
  established: 1992,

  phoneDisplay: '095959 91760',
  phoneTel: '+919595991760',
  whatsappNumber: '919595991760', // country code + number, digits only

  address: {
    mr: 'वाळवेकर कॉम्प्लेक्सच्या समोर, काळा मारुती रोड, लाल चौक, उरुण इस्लामपूर, महाराष्ट्र – ४१५४०९',
    en: 'Front of Walvekar Complex, Kala Maruti Road, Lal Chowk, Uran Islampur, Maharashtra 415409',
  } as Bilingual,
  // Plain-text address used for structured data and the directions link
  addressParts: {
    street: 'Front of Walvekar Complex, Kala Maruti Road, Lal Chowk',
    locality: 'Uran Islampur',
    region: 'Maharashtra',
    postalCode: '415409',
    country: 'IN',
  },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Ganesh Sign Board, Walvekar Complex, Kala Maruti Road, Lal Chowk, Uran Islampur 415409'),

  hours: {
    mr: 'सकाळी ९ ते रात्री ८ · मंगळवार बंद',
    en: '9 AM – 8 PM · Closed on Tuesday',
  } as Bilingual,
  // For LocalBusiness structured data
  openingHours: { days: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '09:00', closes: '20:00' },

  // Add real links here when available. Empty values are hidden.
  social: {
    instagram: '',
    facebook: '',
    youtube: '',
  },

  // Live website address (used for structured data). Example: 'https://ganeshart.pages.dev'
  siteUrl: '',

  owner: {
    name: { mr: '', en: '' } as Bilingual, // e.g. { mr: '…', en: '…' }
    designation: { mr: 'मालक', en: 'Proprietor' } as Bilingual,
  },
}
