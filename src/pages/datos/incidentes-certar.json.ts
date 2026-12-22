import { json } from '../../data/certar'

export const prerender = true

export const GET = () => new Response(json(), { headers: { 'Content-Type': 'application/json' } })
