import type { Map as GLMap, StyleSpecification } from 'maplibre-gl'
import { style } from './style'
import { overview } from './flatMap'
export type Mode = 'light' | 'dark' | 'system'
export type MapSettings = {
  mode: Mode
  relief: boolean
  rail: boolean
  stations: boolean
  buildings: boolean
  labels: boolean
}
const day: Record<string, string> = {
  '#acdaf6': '#d6d1c6',
  '#9cd2f4': '#cbc5b8',
  '#8ccce8': '#bfb8aa',
  '#7fc6e2': '#b4ac9d',
  '#f6f4e9': '#f4f0e6',
  '#f8f8f5': '#f7f4ec',
  '#f7f8ef': '#f2eee3',
  '#f8f8ef': '#f3efe5',
  '#f5f4e9': '#efebe0',
  '#e7f1e0': '#e4e3d4',
  '#c3e1c5': '#d6d9c6',
  '#abd2bd': '#c7ccba',
  '#d4d7ca': '#c4bfb2',
  '#e9ebe4': '#dfd9cc',
  '#fafafa': '#fbf9f4',
  '#ffffff': '#fbf9f4',
  '#91cfa0': '#bfc8ae',
  '#bce3ac': '#cfd4bd',
  '#efdfb8': '#e7d9bc',
  '#b6dbcf': '#c8cfc3',
  '#e6e8cb': '#e3e0cb',
  '#c0e5b6': '#d2d7c1',
  '#e7e5e6': '#e3dfd7',
  '#ebeae6': '#e6e1d8',
  '#f8dfe0': '#ebd9d6',
  '#f6ebcf': '#efe2c7',
  '#eeeae2': '#e8e2d7',
  '#a4d59f': '#c5ccb3',
  '#fff': '#fbf9f4',
  '#e4d4af': '#dbc9a3',
  '#fff9dd': '#f3ead2',
  '#d9d9d7': '#cfc9bc',
  '#eeede9': '#e5dfd4',
  '#788e9f': '#6e655c',
  '#808795': '#5e564e',
  white: '#fbf9f4',
  '#3885b4': '#7c6f60',
  '#d6f3ff': '#e0dbd0',
  '#425668': '#2a241f',
  '#716f72': '#595149',
  '#ffffffcc': '#f8f5eedd',
  '#8c8199': '#78685c',
  '#776696': '#8c2d42',
  '#877590': '#7a635e',
  '#618e77': '#8c8676',
  '#7a947f': '#9d9685',
}
const night: Record<string, string> = {
  '#acdaf6': '#080a0e',
  '#9cd2f4': '#0b0e14',
  '#8ccce8': '#10141c',
  '#7fc6e2': '#141923',
  '#f6f4e9': '#15181f',
  '#f8f8f5': '#181c24',
  '#f7f8ef': '#161a22',
  '#f8f8ef': '#171b23',
  '#f5f4e9': '#151920',
  '#e7f1e0': '#181e1d',
  '#c3e1c5': '#1b221e',
  '#abd2bd': '#222b26',
  '#d4d7ca': '#2b303a',
  '#e9ebe4': '#383d48',
  '#fafafa': '#9ca3af',
  '#ffffff': '#0f1116',
  '#91cfa0': '#1b2820',
  '#bce3ac': '#212e24',
  '#efdfb8': '#2a251c',
  '#b6dbcf': '#1a2422',
  '#e6e8cb': '#22241d',
  '#c0e5b6': '#1d281f',
  '#e7e5e6': '#202229',
  '#ebeae6': '#1c1f26',
  '#f8dfe0': '#2a1d20',
  '#f6ebcf': '#28231b',
  '#eeeae2': '#1e2128',
  '#a4d59f': '#1c2a1f',
  '#fff': '#2a2f3a',
  '#e4d4af': '#362d1e',
  '#fff9dd': '#5c4b2b',
  '#d9d9d7': '#262b35',
  '#eeede9': '#262b35',
  '#788e9f': '#8c939f',
  '#808795': '#b8bec9',
  white: '#11141a',
  '#3885b4': '#c9a24b',
  '#d6f3ff': '#0b0d12',
  '#425668': '#ebe6dc',
  '#716f72': '#a39f97',
  '#ffffffcc': '#0d0f14e0',
  '#8c8199': '#7d776a',
  '#776696': '#d4a644',
  '#877590': '#9e8449',
  '#618e77': '#07090d',
  '#7a947f': '#1b2029',
}
function tone(value: unknown, map: Record<string, string>): unknown {
  if (typeof value === 'string' && value in map) return map[value]
  if (Array.isArray(value)) return value.map((v) => tone(v, map))
  return value
}
function tint(layer: string, key: string, value: unknown, dark: boolean) {
  if (dark && layer === 'terrain' && key === 'hillshade-highlight-color') return '#666b75'
  if (dark && layer === 'ties' && key === 'line-color') return '#2e333d'
  if (!dark && layer === 'ties' && key === 'line-color') return '#a99f8f'
  return tone(value, dark ? night : day)
}
for (const source of ['land', 'india', 'world', 'states'] as const) {
  const spec = style.sources[source]
  if (spec.type === 'geojson') spec.data = overview(source === 'world' ? 'borders' : source)
}
const lightStyle = structuredClone(style)
const darkStyle = structuredClone(style)
for (const layer of lightStyle.layers) {
  if (!('paint' in layer) || !layer.paint) continue
  for (const [key, value] of Object.entries(layer.paint))
    if (key.includes('color'))
      Object.assign(layer.paint, { [key]: tint(layer.id, key, value, false) })
}
for (const layer of darkStyle.layers) {
  if (!('paint' in layer) || !layer.paint) continue
  for (const [key, value] of Object.entries(layer.paint))
    if (key.includes('color'))
      Object.assign(layer.paint, { [key]: tint(layer.id, key, value, true) })
}
export const palette = (dark: boolean): StyleSpecification => (dark ? darkStyle : lightStyle)
export function updatePalette(m: GLMap, dark: boolean) {
  for (const layer of palette(dark).layers) {
    if (!('paint' in layer) || !layer.paint || !m.getLayer(layer.id)) continue
    for (const [key, value] of Object.entries(layer.paint))
      if (key.includes('color'))
        m.setPaintProperty(layer.id, key as Parameters<GLMap['setPaintProperty']>[1], value)
  }
}
