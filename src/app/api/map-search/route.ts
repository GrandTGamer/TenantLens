import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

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

type GoogleAddressComponent = {
  long_name: string
  short_name: string
  types: string[]
}

type GoogleGeocodeResult = {
  formatted_address: string
  place_id: string
  address_components: GoogleAddressComponent[]
  geometry: {
    location: {
      lat: number
      lng: number
    }
    location_type?: string
  }
}

type GoogleGeocodeResponse = {
  status: string
  error_message?: string
  results?: GoogleGeocodeResult[]
}

function getMapsApiKey() {
  return (
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY
  )
}

function getComponent(
  components: GoogleAddressComponent[],
  type: string
) {
  return components.find((component) => component.types.includes(type))
}

function getBorough(components: GoogleAddressComponent[]) {
  const directBorough = components.find((component) =>
    NYC_BOROUGHS.has(component.long_name)
  )?.long_name

  if (directBorough) return directBorough

  const county = getComponent(components, 'administrative_area_level_2')?.long_name
  return county ? BOROUGH_BY_COUNTY[county] : null
}

function getNeighborhood(components: GoogleAddressComponent[]) {
  return (
    getComponent(components, 'neighborhood')?.long_name ||
    getComponent(components, 'sublocality_level_2')?.long_name ||
    getComponent(components, 'sublocality')?.long_name ||
    null
  )
}

function getAddressCandidates(address: string) {
  const normalized = address.replace(/\s+/g, ' ').trim()
  const alreadyLooksLocal =
    /\b(new york|ny|manhattan|brooklyn|queens|bronx|staten island)\b/i.test(
      normalized
    )

  if (alreadyLooksLocal) return [normalized]

  return [
    normalized,
    `${normalized}, New York, NY`,
    `${normalized}, Brooklyn, NY`,
    `${normalized}, Queens, NY`,
    `${normalized}, Bronx, NY`,
    `${normalized}, Manhattan, NY`,
    `${normalized}, Staten Island, NY`,
  ]
}

async function geocodeAddress(address: string, apiKey: string) {
  for (const candidate of getAddressCandidates(address)) {
    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
    url.searchParams.set('address', candidate)
    url.searchParams.set('components', 'country:US|administrative_area:NY')
    url.searchParams.set('region', 'us')
    url.searchParams.set('key', apiKey)

    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) {
      return {
        error: 'Google Maps could not process that address right now.',
        status: 502,
      } as const
    }

    const data = (await response.json()) as GoogleGeocodeResponse

    if (data.status === 'OK' && data.results?.length) {
      return { result: data.results[0] } as const
    }

    if (data.status !== 'ZERO_RESULTS') {
      console.error(
        '[/api/map-search] Google geocode error:',
        data.status,
        data.error_message
      )
      return {
        error: 'We could not look up that address right now.',
        status: 502,
      } as const
    }
  }

  return {
    error: 'We could not find that address. Try adding the borough or ZIP code.',
    status: 404,
  } as const
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { address?: unknown }
    const address = typeof body.address === 'string' ? body.address.trim() : ''

    if (address.length < 3) {
      return NextResponse.json(
        { error: 'Please enter a housing address to search.' },
        { status: 400 }
      )
    }

    const apiKey = getMapsApiKey()
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Maps is not configured yet.' },
        { status: 500 }
      )
    }

    const geocode = await geocodeAddress(address, apiKey)
    if ('error' in geocode) {
      return NextResponse.json(
        { error: geocode.error },
        { status: geocode.status }
      )
    }

    const result = geocode.result
    const borough = getBorough(result.address_components)
    const neighborhood = getNeighborhood(result.address_components)
    const transitNote = neighborhood
      ? `Use the map to check nearby subway and bus options around ${neighborhood}.`
      : borough
        ? `Use the map to check nearby subway and bus options in ${borough}.`
        : null

    return NextResponse.json({
      searchedAddress: address,
      formattedAddress: result.formatted_address,
      placeId: result.place_id,
      location: result.geometry.location,
      borough,
      neighborhood,
      transitNote,
    })
  } catch (err) {
    console.error('[/api/map-search]', err)
    return NextResponse.json(
      { error: 'Failed to search for that address.' },
      { status: 500 }
    )
  }
}
