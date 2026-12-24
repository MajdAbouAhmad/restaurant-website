import type { Location } from '@/data/schema';
import { buildWeek } from './helpers';

export const locations: Location[] = [
  {
    id: 'loc-alder',
    slug: 'alder-street',
    name: 'Alder Street',
    address: {
      line1: '204 Alder Street',
      city: 'Portland',
      state: 'OR',
      zip: '97205',
    },
    phone: '(503) 555-0142',
    hours: buildWeek('17:00', '22:00', ['mon']),
    image: { kind: 'seed', key: 'space/interior', alt: 'The dining room at Alder Street' },
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=204+Alder+St+Portland+OR+97205',
    deliveryEnabled: true,
    pickupEnabled: true,
    note: 'Our flagship room. Walk-ins welcome at the bar every night.',
  },
  {
    id: 'loc-pearl',
    slug: 'pearl-district',
    name: 'Pearl District',
    address: {
      line1: '1122 NW Marshall Street',
      city: 'Portland',
      state: 'OR',
      zip: '97209',
    },
    phone: '(503) 555-0177',
    hours: buildWeek('17:00', '23:00', ['mon', 'tue']),
    image: { kind: 'seed', key: 'space/table', alt: 'A candlelit table in the Pearl District room' },
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=1122+NW+Marshall+St+Portland+OR+97209',
    deliveryEnabled: true,
    pickupEnabled: true,
    note: 'A smaller room with a longer wine list. Reservations recommended.',
  },
];
