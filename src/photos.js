// Menu photos live in src/assets/menu/<item-id>.webp and category covers in src/assets/categories/<category-id>.webp.
// Replace a file (same name, jpg/png/webp/avif) and it shows up everywhere. Items without a file keep a blank frame.
const byName = (files) => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]))

const MENU = byName(import.meta.glob('./assets/menu/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' }))
const CATS = byName(import.meta.glob('./assets/categories/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' }))
const HERO = byName(import.meta.glob('./assets/hero/*.webp', { eager: true, query: '?url', import: 'default' }))

export const itemPhoto = (id) => MENU[id]
export const categoryPhoto = (id) => CATS[id]
export const heroPhoto = (name) => HERO[name]
