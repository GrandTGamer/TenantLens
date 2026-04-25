import MapSearchClient from './MapSearchClient'

type PageProps = {
  searchParams?: {
    address?: string | string[]
  }
}

export default function MapSearchPage({ searchParams }: PageProps) {
  const initialAddress = Array.isArray(searchParams?.address)
    ? searchParams?.address[0] ?? ''
    : searchParams?.address ?? ''

  return (
    <MapSearchClient
      initialAddress={initialAddress}
      publicMapsKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ''}
    />
  )
}
