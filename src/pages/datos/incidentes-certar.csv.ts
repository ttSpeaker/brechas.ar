import { csv } from '../../data/certar'

export const prerender = true

export const GET = () => new Response(csv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
