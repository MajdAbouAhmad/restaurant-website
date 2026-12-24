export const MESSAGES = {
  quota:
    'Demo storage is full. Remove a photo or reset the demo data from the owner dashboard.',
  storageUnavailable:
    'This browser is blocking local storage. Changes will work now but won’t survive a reload.',
  storageRecovered: 'Demo data restored for this tab.',
  soldOut: 'That dish just sold out. Try another.',
  minOrder: (missing: string) => `Add ${missing} more to place a delivery order.`,
  zipOutOfRange: (zip: string) =>
    `We don’t deliver to ${zip} yet — pickup is available at both locations.`,
  wrongLogin: 'Email or password is incorrect.',
  duplicateEmail: 'An account with this email already exists.',
  importInvalid: 'This backup doesn’t match the current data format.',
  saveInvalid: 'Some details are invalid, so nothing was saved. Check the highlighted fields.',
  cartPruned: 'Dishes that are no longer on the menu were removed from your bag.',
  orderMissing: 'We can’t find that order in this session.',
  imageTooLarge: 'That image is too large. Try one under 8 MB.',
  tooManyUploads: 'You can keep up to 6 uploaded photos in this demo.',
  saved: 'Saved.',
  savedCatalog: 'Menu saved. The public site is up to date.',
  resetEverything: 'Everything was reset to the sample content.',
  resetContent: 'Sample menu and content restored.',
  ordersCleared: 'Order history cleared.',
  photosCleared: 'Uploaded photos removed.',
  newsletterDuplicate: 'You’re already on the list — thanks!',
  newsletterJoined: 'You’re on the list. See you at dinner.',
  deleted: (name: string) => `${name} deleted.`,
  restored: (name: string) => `${name} restored.`,
  cartAdded: (name: string) => `${name} added to your order.`,
  cartRemoved: (name: string) => `${name} removed.`,
  cartFull: 'That’s the 50-line limit for this demo.',
  maxQty: 'You can order up to 20 of one dish.',
  orderPlaced: 'Order placed. The kitchen has it.',
  signedOut: 'You’re signed out.',
  profileSaved: 'Profile updated.',
  addressSaved: 'Address saved.',
  addressRemoved: 'Address removed.',
  passwordChanged: 'Password updated.',
  copyFailed: 'Could not copy automatically — select the text instead.',
} as const;

export function storageErrorMessage(code?: 'quota' | 'unavailable'): string {
  return code === 'quota' ? MESSAGES.quota : MESSAGES.storageUnavailable;
}
