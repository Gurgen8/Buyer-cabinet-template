import type { PaymentStatus, ProcessingStage } from './types'

export interface StageMeta {
  id: ProcessingStage
  /** Short label for the progress line. */
  label: string
  /** What the stage means for the buyer, shown under the label. */
  hint: string
}

/**
 * Buyer-facing processing chain. Internal steps of the trading company
 * (assigning a manager, requesting supplier prices, approving margin…) are
 * deliberately collapsed: the buyer only needs to know which "phase" the
 * request is in and what comes next.
 */
export const STAGES: StageMeta[] = [
  { id: 'received', label: 'Заявка получена', hint: 'Менеджер проверяет список' },
  { id: 'matching', label: 'Подбор товаров', hint: 'Ищем товары у поставщиков' },
  { id: 'offer', label: 'Счёт готов', hint: 'Проверьте подбор и оплатите' },
  { id: 'assembling', label: 'Комплектация', hint: 'Собираем заказ на складе' },
  { id: 'shipped', label: 'Отгружено', hint: 'Заказ передан в доставку' },
]

export function stageIndex(stage: ProcessingStage): number {
  return STAGES.findIndex((s) => s.id === stage)
}

export type Tone = 'neutral' | 'info' | 'warning' | 'success'

export const PAYMENT_META: Record<PaymentStatus, { label: string; hint: string; tone: Tone }> = {
  not_issued: {
    label: 'Счёт ещё не выставлен',
    hint: 'Оплачивать пока ничего не нужно',
    tone: 'neutral',
  },
  unpaid: {
    label: 'Ожидает оплаты',
    hint: 'Оплатите счёт, чтобы мы начали комплектацию',
    tone: 'warning',
  },
  checking: {
    label: 'Проверяем оплату',
    hint: 'Обычно до 1 рабочего дня после поступления средств',
    tone: 'info',
  },
  paid: {
    label: 'Оплачено',
    hint: 'Оплата получена',
    tone: 'success',
  },
}
