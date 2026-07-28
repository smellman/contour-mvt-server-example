import './style.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  Map,
  NavigationControl,
  GeolocateControl,
  setWorkerUrl,
} from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
setWorkerUrl(workerUrl)

const styleURL = 'https://tile.openstreetmap.jp/styles/maptiler-basic-ja/style.json'
const init = async () => {
  const style = await fetch(styleURL).then((res) => res.json())

  style['sources']['contours'] = {
    type: 'vector',
    tiles: ['https://dev.smellman.org/contours/mapzen-detailed/{z}/{x}/{y}.pbf'],
    minzoom: 1,
    maxzoom: 15,
  }

  style['layers'].push({
    id: 'contour-layer',
    type: 'line',
    source: 'contours',
    'source-layer': 'contours',
    filter: ['>', ['get', 'ele'], 0],
    paint: {
      'line-color': 'rgba(0,0,0, 50%)',
      'line-width': ['match', ['get', 'level'], 1, 1, 0.5]
    }
  })

  style['layers'].push({
    id: 'contour-label',
    type: 'symbol',
    source: 'contours',
    'source-layer': 'contours',
    filter: [
      'all', 
      ['>', ['get', 'ele'], 0], 
      ['==', ['get', 'level'], 1]
    ],
    layout: {
      'symbol-placement': 'line',
      'text-field': ['concat', ['number-format', ['get', 'ele'], {}], 'm'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 11,
    },
    paint: {
      'text-halo-color': '#fff',
      'text-halo-width': 1,
    }
  })

  const map = new Map({
    container: 'map',
    style: style,
    center: [139.7670, 35.6814],
    zoom: 12,
    hash: true,
  })

  map.addControl(new NavigationControl(), 'top-right')
  map.addControl(new GeolocateControl({
    positionOptions: {
      enableHighAccuracy: true,
    },
    trackUserLocation: true,
  }), 'top-right')
}

init()