'use client'

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, Bookmark, LocateFixed, MapPin } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { getSavedResults } from '@/lib/storage'
import { getSavedListingSummary } from '@/lib/savedListingSummary'

type GoogleLatLngLiteral = {
  lat: number
  lng: number
}

type GoogleLatLng = {
  lat: () => number
  lng: () => number
}

type GoogleGeocoderResult = {
  formatted_address: string
  place_id: string
  address_components: {
    long_name: string
    short_name: string
    types: string[]
  }[]
  geometry: {
    location: GoogleLatLng
  }
}

type GoogleGeocoderStatus = 'OK' | string
type GoogleMapsLibrary = 'maps' | 'geocoding' | 'marker'

type GoogleMapsApi = {
  Map: new (
    element: HTMLElement,
    options: { center: GoogleLatLngLiteral; zoom: number }
  ) => {
    setCenter: (location: GoogleLatLng | GoogleLatLngLiteral) => void
    setZoom: (zoom: number) => void
  }
  Marker: new (options: {
    position: GoogleLatLng | GoogleLatLngLiteral
    map: unknown
  }) => {
    setMap: (map: unknown | null) => void
  }
  Geocoder: new () => {
    geocode: (
      request: {
        address: string
        componentRestrictions?: { country?: string }
        region?: string
      },
      callback: (
        results: GoogleGeocoderResult[] | null,
        status: GoogleGeocoderStatus
      ) => void
    ) => void
  }
  importLibrary?: (library: GoogleMapsLibrary) => Promise<unknown>
}

declare global {
  interface Window {
    google?: {
      maps?: GoogleMapsApi
    }
    tenantLensGoogleMapsInit?: () => void
  }
}

type MapSearchResult = {
  searchedAddress: string
  formattedAddress: string
  placeId: string
  location: {
    lat: number
    lng: number
  }
  borough: string | null
  neighborhood: string | null
  transitNote: string | null
}

type Props = {
  initialAddress: string
  publicMapsKey: string
}

type SavedListingOption = {
  id: string
  title: string
  address: string | null
  borough: string | null
  coordinates: {
    lat: number
    lng: number
  } | null
}

const NYC_CENTER = { lat: 40.7128, lng: -74.006 }
const MAPS_SCRIPT_ID = 'google-maps-js'
let mapsScriptPromise: Promise<void> | null = null

function hasMapsConstructors(maps?: GoogleMapsApi) {
  return (
    typeof maps?.Map === 'function' &&
    typeof maps.Geocoder === 'function' &&
    typeof maps.Marker === 'function'
  )
}

function loadGoogleMapsScript(publicMapsKey: string) {
  if (hasMapsConstructors(window.google?.maps)) {
    return Promise.resolve()
  }

  if (mapsScriptPromise) {
    return mapsScriptPromise
  }

  mapsScriptPromise = new Promise<void>((resolve, reject) => {
    window.tenantLensGoogleMapsInit = () => {
      resolve()
    }

    const existingScript = document.getElementById(MAPS_SCRIPT_ID)
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(), { once: true })
      existingScript.addEventListener('error', () => {
        reject(new Error('Google Maps script failed to load.'))
      }, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = MAPS_SCRIPT_ID
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(publicMapsKey)}&libraries=places&callback=tenantLensGoogleMapsInit`
    script.async = true
    script.defer = true
    script.addEventListener('error', () => {
      mapsScriptPromise = null
      reject(new Error('Google Maps script failed to load.'))
    }, { once: true })
    document.head.appendChild(script)
  })

  return mapsScriptPromise
}

async function loadGoogleMapsLibraries(publicMapsKey: string) {
  await loadGoogleMapsScript(publicMapsKey)

  const maps = window.google?.maps

  if (!maps) {
    throw new Error('Google Maps API is not available.')
  }

  if (maps.importLibrary) {
    await Promise.all([
      maps.importLibrary('maps'),
      maps.importLibrary('geocoding'),
      maps.importLibrary('marker'),
    ])
  }

  if (!hasMapsConstructors(window.google?.maps)) {
    throw new Error('Google Maps constructors are not available.')
  }
}

const BOROUGH_BY_COUNTY: Record<string, string> = {
  'New York County': 'Manhattan',
  'Kings County': 'Brooklyn',
  'Queens County': 'Queens',
  'Bronx County': 'Bronx',
  'Richmond County': 'Staten Island',
}

const NYC_BOROUGHS = new Set([
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
])

function cleanAddressForGeocoding(address: string) {
  const cleaned = address.replace(/\s+/g, ' ').trim()
  if (!cleaned) return ''

  return /\b(ny|new york)\b/i.test(cleaned)
    ? cleaned
    : `${cleaned}, New York, NY`
}

function getComponent(
  components: GoogleGeocoderResult['address_components'],
  type: string
) {
  return components.find((component) => component.types.includes(type))
}

function getBorough(components: GoogleGeocoderResult['address_components']) {
  const directBorough = components.find((component) =>
    NYC_BOROUGHS.has(component.long_name)
  )?.long_name

  if (directBorough) return directBorough

  const county = getComponent(components, 'administrative_area_level_2')?.long_name
  return county ? BOROUGH_BY_COUNTY[county] || null : null
}

function getNeighborhood(components: GoogleGeocoderResult['address_components']) {
  return (
    getComponent(components, 'neighborhood')?.long_name ||
    getComponent(components, 'sublocality_level_2')?.long_name ||
    getComponent(components, 'sublocality')?.long_name ||
    null
  )
}

function boroughFallbackAddress(address: string, borough?: string | null) {
  if (borough && borough !== 'Citywide/Unknown') return `${borough}, NY`

  const matchedBorough = Array.from(NYC_BOROUGHS).find((name) =>
    address.toLowerCase().includes(name.toLowerCase())
  )

  return matchedBorough ? `${matchedBorough}, NY` : 'New York, NY'
}

function geocodeAddress(
  geocoder: InstanceType<GoogleMapsApi['Geocoder']>,
  address: string
) {
  return new Promise<GoogleGeocoderResult>((resolve, reject) => {
    geocoder.geocode(
      {
        address,
        componentRestrictions: { country: 'US' },
        region: 'us',
      },
      (results, status) => {
        if (status === 'OK' && results?.[0]) {
          resolve(results[0])
          return
        }

        reject(status)
      }
    )
  })
}

function getSavedListingOptions() {
  return getSavedResults()
    .filter((result) => result.type === 'listing')
    .map((result): SavedListingOption => {
      const listing = getSavedListingSummary(result)

      return {
        id: result.id,
        title: listing?.title || result.title,
        address: listing?.address || null,
        borough: listing?.borough || null,
        coordinates: listing?.coordinates || null,
      }
    })
}

export default function MapSearchClient({
  initialAddress,
  publicMapsKey,
}: Props) {
  const [address, setAddress] = useState(initialAddress)
  const [result, setResult] = useState<MapSearchResult | null>(null)
  const [error, setError] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [isMapsReady, setIsMapsReady] = useState(false)
  const [savedListings, setSavedListings] = useState<SavedListingOption[]>([])
  const [selectedSavedId, setSelectedSavedId] = useState<string | null>(null)
  const mapCardRef = useRef<HTMLDivElement>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<InstanceType<GoogleMapsApi['Map']> | null>(null)
  const markerRef = useRef<InstanceType<GoogleMapsApi['Marker']> | null>(null)
  const geocoderRef = useRef<InstanceType<GoogleMapsApi['Geocoder']> | null>(null)

  useEffect(() => {
    let isCancelled = false

    const markMapsReady = async () => {
      try {
        await loadGoogleMapsLibraries(publicMapsKey)
        if (!isCancelled) {
          setError('')
          setIsMapsReady(true)
        }
      } catch {
        if (!isCancelled) {
          setError('Google Maps could not be loaded. Please try again in a moment.')
        }
      }
    }

    const handleMapsApiError = (event: ErrorEvent) => {
      const message = event.message || ''
      if (!message.includes('Google Maps JavaScript API error')) return

      if (message.includes('BillingNotEnabledMapError')) {
        setError('Google Maps billing is not enabled for this API key. Enable billing in Google Cloud, then refresh and try again.')
      }
    }
    window.addEventListener('error', handleMapsApiError)

    if (!publicMapsKey) {
      return () => {
        isCancelled = true
        window.removeEventListener('error', handleMapsApiError)
      }
    }

    if (window.google?.maps) {
      void markMapsReady()
      return () => {
        isCancelled = true
        window.removeEventListener('error', handleMapsApiError)
      }
    }

    void markMapsReady()

    return () => {
      isCancelled = true
      window.removeEventListener('error', handleMapsApiError)
    }
  }, [publicMapsKey])

  useEffect(() => {
    if (!isMapsReady || !window.google?.maps || !mapContainerRef.current) return

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new window.google.maps.Map(mapContainerRef.current, {
        center: NYC_CENTER,
        zoom: 11,
      })
    }

    if (!geocoderRef.current) {
      geocoderRef.current = new window.google.maps.Geocoder()
    }
  }, [isMapsReady])

  const updateMapLocation = useCallback((
    location: GoogleLatLng | GoogleLatLngLiteral,
    zoom = 15
  ) => {
    const maps = window.google?.maps
    const map = mapInstanceRef.current
    if (!maps || !map) {
      return
    }

    map.setCenter(location)
    map.setZoom(zoom)

    markerRef.current?.setMap(null)
    markerRef.current = new maps.Marker({
      position: location,
      map,
    })
  }, [])

  const searchAddress = useCallback(async (
    addressToSearch: string,
    borough?: string | null
  ) => {
    const cleanedAddress = cleanAddressForGeocoding(addressToSearch)

    if (!cleanedAddress) {
      setError('Please enter a housing address to search.')
      setResult(null)
      return
    }

    const geocoder = geocoderRef.current
    if (!geocoder) {
      setError('Google Maps is still loading. Please try again in a moment.')
      return
    }

    setIsSearching(true)
    setError('')

    try {
      let geocodeResult: GoogleGeocoderResult

      try {
        geocodeResult = await geocodeAddress(geocoder, cleanedAddress)
      } catch {
        geocodeResult = await geocodeAddress(
          geocoder,
          boroughFallbackAddress(cleanedAddress, borough)
        )
      }

      const location = geocodeResult.geometry.location
      const locationLiteral = {
        lat: location.lat(),
        lng: location.lng(),
      }
      const resultBorough = getBorough(geocodeResult.address_components)
      const neighborhood = getNeighborhood(geocodeResult.address_components)

      updateMapLocation(location)
      setResult({
        searchedAddress: cleanedAddress,
        formattedAddress: geocodeResult.formatted_address,
        placeId: geocodeResult.place_id,
        location: locationLiteral,
        borough: resultBorough,
        neighborhood,
        transitNote: neighborhood
          ? `Use the map to check nearby subway and bus options around ${neighborhood}.`
          : resultBorough
            ? `Use the map to check nearby subway and bus options in ${resultBorough}.`
            : null,
      })
      mapCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    } catch {
      setResult(null)
      setError('We could not look up that address. Try a more complete address.')
    } finally {
      setIsSearching(false)
    }
  }, [updateMapLocation])

  useEffect(() => {
    setSavedListings(getSavedListingOptions())
  }, [])

  useEffect(() => {
    if (isMapsReady && initialAddress.trim()) {
      void searchAddress(initialAddress)
    }
  }, [initialAddress, isMapsReady, searchAddress])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void searchAddress(address)
  }

  function handleUseSavedListing(listing: SavedListingOption) {
    if (!listing.address) return

    setSelectedSavedId(listing.id)
    setAddress(listing.address)
    void searchAddress(listing.address, listing.borough)
  }

  const areaLabel = [result?.neighborhood, result?.borough]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
          <MapPin className="h-3.5 w-3.5" />
          Library
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Map Search
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Search a housing address and view the location on Google Maps.
        </p>
      </div>

      <div className="card">
        <form
          onSubmit={handleSubmit}
          className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end"
        >
          <Input
            id="map-search-address"
            label="Housing address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Example: 199 Chambers St, New York, NY"
            autoComplete="street-address"
          />
          <Button
            type="submit"
            isLoading={isSearching}
            leftIcon={<LocateFixed className="h-4 w-4" />}
            className="w-full md:w-auto"
          >
            Search Address
          </Button>
        </form>

        {error && (
          <div className="mt-4 flex gap-3 rounded-xl border border-warn/25 bg-warn-light p-4 text-sm text-warn-dark">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <div ref={mapCardRef} className="card overflow-hidden p-0 scroll-mt-6">
          <div className="border-b border-surface-200 px-5 py-4 dark:border-zinc-800">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="section-title text-base">Google Maps Location</h2>
                <p className="section-sub">
                  {result
                    ? result.formattedAddress
                    : 'Search an address to drop a marker on the map.'}
                </p>
              </div>
              {result && (
                <div className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs text-brand-900 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-100">
                  <p className="font-semibold">Area</p>
                  <p>{areaLabel || 'Not available from this address lookup'}</p>
                </div>
              )}
            </div>
          </div>
          <div className="h-[420px] bg-brand-50/60 dark:bg-zinc-900">
            {publicMapsKey ? (
              <div
                ref={mapContainerRef}
                aria-label="Google Map address search"
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-card dark:bg-zinc-800 dark:text-brand-300">
                  <MapPin className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Google Maps embed needs a public Maps key
                </h3>
                <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                  Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to show the interactive map.
                  Address lookup uses the Google Maps JavaScript Geocoder.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="card h-fit">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300">
              <Bookmark className="h-5 w-5" />
            </div>
            <div>
              <h2 className="section-title text-base">Saved Listings</h2>
              <p className="section-sub">Use a saved housing address.</p>
            </div>
          </div>

          <div className="divider my-4" />

          {savedListings.length > 0 ? (
            <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
              {savedListings.map((listing) => {
                const isSelected = selectedSavedId === listing.id
                const locationLabel = listing.address
                  ? listing.address
                  : listing.borough
                    ? `Approximate location: ${listing.borough}, NY`
                    : 'Location not available'
                return (
                  <div
                    key={listing.id}
                    className={[
                      'rounded-xl border p-3 transition-all',
                      isSelected
                        ? 'border-brand-400 bg-brand-50 shadow-card dark:border-brand-600 dark:bg-brand-950/40'
                        : 'border-surface-200 bg-white dark:border-zinc-700 dark:bg-zinc-900',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                          {listing.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                          {locationLabel}
                        </p>
                        <p className="mt-1 text-xs font-medium text-brand-700 dark:text-brand-300">
                          {listing.borough || 'Borough not available'}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        type="button"
                        variant={isSelected ? 'primary' : 'secondary'}
                        disabled={!listing.address}
                        title={!listing.address ? 'No usable address available' : undefined}
                        onClick={() => handleUseSavedListing(listing)}
                        className="shrink-0"
                      >
                        Use Address
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-brand-200 bg-brand-50/60 p-4 text-sm leading-relaxed text-brand-900 dark:border-brand-800 dark:bg-brand-950/30 dark:text-brand-100">
              No saved listings yet. Save a housing option to quickly view it on the map.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
