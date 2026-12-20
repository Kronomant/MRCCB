export function getDeliveryStatus(
  atendimento: Atendimento,
  deliveries: ProntuarioDeliveryData[]
): ProntuarioDeliveryStatus {
  if (atendimento.devolvido) return 'devolvido'
  return (
    deliveries.find((delivery) => delivery.reunionId === atendimento.reunionId)?.status ??
    'pendente'
  )
}

export function summarizeHistory(
  atendimentos: Atendimento[],
  deliveries: ProntuarioDeliveryData[]
) {
  const pendingReunions = new Set(
    atendimentos
      .filter((atendimento) => getDeliveryStatus(atendimento, deliveries) === 'pendente')
      .map((atendimento) => atendimento.reunionId)
  )
  for (const delivery of deliveries) {
    if (
      delivery.status === 'pendente' &&
      !atendimentos.some((a) => a.reunionId === delivery.reunionId && a.devolvido)
    ) {
      pendingReunions.add(delivery.reunionId)
    }
  }
  return {
    pending: pendingReunions.size,
    cash: atendimentos.reduce((total, a) => total + (a.value ?? 0), 0),
    card: atendimentos.reduce((total, a) => total + (a.cardValue ?? 0), 0),
    clothes: atendimentos.reduce((total, a) => total + (a.clothesValue ?? 0), 0),
    baskets: atendimentos.reduce((total, a) => total + (a.foodBasketQuantity ?? 0), 0)
  }
}
