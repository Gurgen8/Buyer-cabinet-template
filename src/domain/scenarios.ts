import rawOrder from '../data/order.json'
import type { ItemState, OrderItem, OrderView, PaymentStatus, ProcessingStage, RawOrder, RawOrderItem } from './types'

const order = rawOrder as RawOrder

const PENDING_ID = order.items.find((i) => i.status === 'pending')?.id

function toItem(raw: RawOrderItem, forceState?: ItemState): OrderItem {
  const state: ItemState = forceState ?? { kind: raw.status === 'matched' ? 'matched' : 'pending' }
  const hasOffer =
    state.kind === 'matched' &&
    raw.supplierName !== null &&
    raw.supplierSku !== null &&
    raw.unitPriceKopecks !== null &&
    raw.lineTotalKopecks !== null

  return {
    id: raw.id,
    clientName: raw.clientName,
    quantity: raw.quantity,
    unit: raw.unit,
    state: hasOffer ? state : state.kind === 'matched' ? { kind: 'pending' } : state,
    offer: hasOffer
      ? {
          supplierName: raw.supplierName!,
          supplierSku: raw.supplierSku!,
          unitPriceKopecks: raw.unitPriceKopecks!,
          lineTotalKopecks: raw.lineTotalKopecks!,
          shippingEta: raw.shippingEta,
        }
      : null,
  }
}

export type ScenarioId =
  | 'received'
  | 'matching'
  | 'offer'
  | 'clarification'
  | 'payment-check'
  | 'assembling'
  | 'shipped'

export interface Scenario {
  id: ScenarioId
  /** Label in the demo switcher. */
  title: string
  build: () => OrderView
}

function base(
  stage: ProcessingStage,
  payment: PaymentStatus,
  items: OrderItem[],
  rest: Pick<OrderView, 'headline' | 'description' | 'action' | 'updatedAt'>,
): OrderView {
  return {
    number: order.number,
    stage,
    payment,
    items,
    invoiceAvailable: payment !== 'not_issued',
    payer: order.payer,
    invoice: order.invoice,
    ...rest,
  }
}

const pendingLeftover =
  'Позицию «Тройник DN160/110 45°» ещё подбираем. Когда найдём, пришлём дополнительный счёт — к оплаченному заказу она не привязана.'

/**
 * Demo scenarios. Only "offer" reproduces order.json one-to-one; the others
 * are the same order at earlier or later moments of its life. Prices are
 * never invented: an item either has the price from order.json or none.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    title: 'Заявка получена',
    build: () =>
      base('received', 'not_issued', order.items.map((i) => toItem(i, { kind: 'pending' })), {
        headline: 'Мы получили вашу заявку',
        description:
          'Менеджер проверяет список из 10 позиций и передаёт его в подбор. Обычно это занимает до 2 часов в рабочее время.',
        action: null,
        updatedAt: '21 декабря, 09:12',
      }),
  },
  {
    id: 'matching',
    title: 'Идёт подбор',
    build: () =>
      base(
        'matching',
        'not_issued',
        order.items.map((i) => (i.id <= 6 ? toItem(i) : toItem(i, { kind: 'pending' }))),
        {
          headline: 'Подбираем товары у поставщиков',
          description:
            'Часть позиций уже подобрана — цены и сроки видны ниже. Счёт выставим, когда закончим подбор или по вашей просьбе на уже подобранное.',
          action: null,
          updatedAt: '21 декабря, 10:30',
        },
      ),
  },
  {
    id: 'clarification',
    title: 'Нужно уточнение',
    build: () =>
      base(
        'offer',
        'unpaid',
        order.items.map((i) =>
          i.id === PENDING_ID
            ? toItem(i, {
                kind: 'clarification',
                question:
                  'У поставщиков есть тройник DN160/110 45° в двух исполнениях: с уплотнительными кольцами и без. Какой вариант нужен?',
                options: ['С уплотнительными кольцами', 'Без уплотнительных колец'],
              })
            : toItem(i),
        ),
        {
          headline: 'Нужен ваш ответ по одной позиции',
          description:
            '9 из 10 позиций подобраны, счёт на них готов. По позиции 10 у менеджера вопрос — без ответа мы не сможем её подобрать.',
          action: {
            title: 'Ответьте менеджеру по позиции 10',
            text: 'Вопрос — в карточке позиции ниже. Счёт на подобранные позиции можно оплатить уже сейчас.',
            cta: 'reply-manager',
          },
          updatedAt: '21 декабря, 11:05',
        },
      ),
  },
  {
    id: 'offer',
    title: 'Счёт готов (данные заявки)',
    build: () =>
      base('offer', order.paymentStatus === 'paid' ? 'paid' : 'unpaid', order.items.map((i) => toItem(i)), {
        headline: 'Счёт на подобранные товары готов',
        description:
          'Подобрали 9 из 10 позиций. Одну позицию ещё ищем у поставщиков — в счёт она не вошла, итог по ней сообщим отдельно.',
        action: {
          title: 'Проверьте подбор и оплатите счёт',
          text: 'Сверьте предложенные товары с вашими позициями. Комплектацию начнём после поступления оплаты.',
          cta: 'download-invoice',
        },
        updatedAt: '21 декабря, 11:40',
      }),
  },
  {
    id: 'payment-check',
    title: 'Проверяем оплату',
    build: () =>
      base('offer', 'checking', order.items.map((i) => toItem(i)), {
        headline: 'Проверяем поступление оплаты',
        description:
          'Вы сообщили об оплате счёта. Как только деньги поступят на счёт, начнём комплектацию. ' + pendingLeftover,
        action: null,
        updatedAt: '22 декабря, 10:15',
      }),
  },
  {
    id: 'assembling',
    title: 'Комплектация',
    build: () =>
      base('assembling', 'paid', order.items.map((i) => toItem(i)), {
        headline: 'Оплата получена, собираем заказ',
        description: 'Товары резервируются у поставщиков и собираются на складе. ' + pendingLeftover,
        action: null,
        updatedAt: '22 декабря, 16:20',
      }),
  },
  {
    id: 'shipped',
    title: 'Отгружено',
    build: () =>
      base('shipped', 'paid', order.items.map((i) => toItem(i)), {
        headline: 'Заказ отгружен',
        description: '9 позиций переданы в доставку. ' + pendingLeftover,
        action: null,
        updatedAt: '27 декабря, 14:00',
      }),
  },
]

export const DEFAULT_SCENARIO: ScenarioId = 'offer'

export function getScenario(id: string | null): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO)!
}

/**
 * Applies the buyer's answers to manager questions. In a real app this would
 * be a POST followed by a refetch; here it is a pure state transition so it
 * can be unit-tested.
 */
export function applyAnswers(view: OrderView, answers: Record<number, string>): OrderView {
  let changed = false
  const items = view.items.map((item): OrderItem => {
    const answer = answers[item.id]
    if (item.state.kind !== 'clarification' || !answer) return item
    changed = true
    return { ...item, state: { kind: 'answered', question: item.state.question, answer } }
  })
  if (!changed) return view
  const stillOpen = items.some((i) => i.state.kind === 'clarification')
  return {
    ...view,
    items,
    headline: stillOpen ? view.headline : 'Спасибо, ответ получен — продолжаем подбор',
    description: stillOpen
      ? view.description
      : '9 из 10 позиций подобраны, счёт на них готов. По позиции 10 менеджер подбирает товар с учётом вашего ответа — цену сообщим отдельно.',
    action:
      stillOpen || view.action?.cta !== 'reply-manager'
        ? view.action
        : {
            title: 'Оплатите счёт на подобранные позиции',
            text: 'Комплектацию начнём после поступления оплаты. Позицию 10 добавим отдельным счётом.',
            cta: 'download-invoice',
          },
  }
}

export { order as rawOrder }
