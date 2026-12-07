import type { Metadata } from 'next'
import Shell from '@/components/fskate/Shell'
import CoopFila from './CoopFila'

export const metadata: Metadata = {
  title: 'Co-op 3x3: jogue com o FSKATE ao vivo',
  description: 'Entre na fila do Co-op 3x3 de eFootball e jogue com o FSKATE durante a live.',
}

export default function CoopPage() {
  return (
    <Shell current="coop">
      <header className="wrap ph">
        <p className="kick">FSKATE eFootball</p>
        <h1>Co-op 3x3</h1>
        <p>Entre na fila, acompanhe a live e jogue com o FSKATE quando sua sala for chamada.</p>
      </header>
      <section className="wrap sec"><CoopFila /></section>
    </Shell>
  )
}
