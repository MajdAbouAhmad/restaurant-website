import type { User } from '@/data/schema';

/**
 * Demo accounts. The credentials are intentionally public (see README).
 * Passwords are stored as PBKDF2-SHA256 records — never plaintext.
 * Regenerate with `node scripts/hash-password.mjs`.
 */
export function createUsers(now: string): User[] {
  return [
    {
      id: 'user-demo',
      name: 'Jordan Lee',
      email: 'demo@onemorebite.com',
      role: 'customer',
      password: {
        algo: 'PBKDF2-SHA256',
        iterations: 150000,
        saltB64: 'Ywo+HP2ZyDYQ4/EOaNJHxg==',
        hashB64: 'YHzU08k+9at6sgOloWRwIICLqmNwyYR/2QuJDP5tzOg=',
      },
      addresses: [
        {
          id: 'addr-demo-home',
          label: 'Home',
          line1: '418 SE Ash Street',
          city: 'Portland',
          state: 'OR',
          zip: '97214',
          isDefault: true,
        },
        {
          id: 'addr-demo-work',
          label: 'Work',
          line1: '1211 SW 5th Avenue',
          line2: 'Suite 900',
          city: 'Portland',
          state: 'OR',
          zip: '97204',
          isDefault: false,
        },
      ],
      favoriteItemIds: ['item-gnocchi', 'item-strawberry'],
      createdAt: now,
    },
    {
      id: 'user-owner',
      name: 'Sam Rivera',
      email: 'owner@onemorebite.com',
      role: 'owner',
      password: {
        algo: 'PBKDF2-SHA256',
        iterations: 150000,
        saltB64: 'nngV1WWUFR6Gc5q2gdDCyA==',
        hashB64: '/+JFKHe7149s/H5A+hVA5AjPDf6G0+Nbu+aojHFRZnQ=',
      },
      addresses: [],
      favoriteItemIds: [],
      createdAt: now,
    },
  ];
}
