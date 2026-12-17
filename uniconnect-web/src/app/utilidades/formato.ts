const numero = new Intl.NumberFormat('es-BO', { maximumFractionDigits: 2 })

export function formatearNumero(valor: number): string {
  return numero.format(valor)
}

export function formatearFecha(fecha: string | null): string {
  if (!fecha) return 'Sin registro'
  const [anio, mes, dia] = fecha.slice(0, 10).split('-')
  if (!anio || !mes || !dia) return fecha
  return `${dia}/${mes}/${anio}`
}

export function porcentaje(parte: number, total: number): number {
  return total > 0 ? (parte / total) * 100 : 0
}

export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}
