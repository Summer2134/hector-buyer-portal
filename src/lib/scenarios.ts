import type {
  OrderItem,
  OrderStage,
  PaymentStatus,
  RawOrderData,
  StageDefinition,
} from '../types/order';

export const ORDER_STAGES: StageDefinition[] = [
  {
    id: 'received',
    shortLabel: 'Принята',
    title: 'Заявка принята в работу',
    badgeLabel: 'Принята в работу',
    defaultPaymentStatus: 'not_invoiced',
    whatHappensNow:
      'Заявка №853933 загружена в учётную систему. Менеджер проверяет номенклатуру и запрашивает цены и сроки у поставщиков.',
    whatHappensNext:
      'По мере получения ответов от поставщиков в таблице появятся подобранные аналоги, цены и предварительный счёт.',
    actionRequired: 'none',
    actionBadge: 'Действий не требуется',
    actionDescription:
      'Ожидайте завершения подбора. Когда позиции будут оценены, здесь появится кнопка скачивания счёта.',
    invoiceAvailable: false,
  },
  {
    id: 'partially_matched',
    shortLabel: 'Подбор товаров',
    title: 'Идёт подбор позиций (9 из 10)',
    badgeLabel: 'Подбор: 9 из 10',
    defaultPaymentStatus: 'unpaid',
    whatHappensNow:
      'Подобраны 9 из 10 позиций на предварительную сумму 131 786 ₽. По 1 позиции («Тройник DN160/110 45°», 4 шт.) менеджер уточняет наличие и цену у поставщиков.',
    whatHappensNext:
      'После подбора оставшейся позиции обновится итоговая сумма и будет сформирован финальный счёт. При срочности можно оплатить предварительный счёт на 9 позиций уже сейчас.',
    actionRequired: 'optional',
    actionBadge: 'Ожидайте подбор или оплатите часть',
    actionDescription:
      'Вы можете скачать предварительный счёт DEMO-853933 на 9 подобранных позиций или дождаться оценки 10-й позиции, чтобы оплатить всё одним платежом.',
    invoiceAvailable: true,
    isDefaultDataset: true,
  },
  {
    id: 'ready_for_approval',
    shortLabel: 'Предложение готово',
    title: 'Все позиции подобраны, счёт готов',
    badgeLabel: 'Готово к оплате',
    defaultPaymentStatus: 'unpaid',
    whatHappensNow:
      'Подобраны все 10 из 10 позиций заявки, цены и сроки отгрузки зафиксированы. Документ на оплату готов к передаче в бухгалтерию.',
    whatHappensNext:
      'После поступления оплаты заказ автоматически перейдёт в комплектацию и отгрузку со склада.',
    actionRequired: 'required',
    actionBadge: 'Требуется проверка и оплата',
    actionDescription:
      'Проверьте соответствие подобранных товаров поставщика вашим позициям, сверьте реквизиты плательщика и оплатите счёт.',
    invoiceAvailable: true,
  },
  {
    id: 'in_fulfillment',
    shortLabel: 'В отгрузке',
    title: 'Комплектация и отгрузка заказа',
    badgeLabel: 'В отгрузке',
    defaultPaymentStatus: 'paid',
    whatHappensNow:
      'Оплата подтверждена, заказ передан в логистику. Позиции со сроком 2–3 рабочих дня собираются к первой отгрузке, позиции со сроком 5–7 рабочих дней заказаны под резерв.',
    whatHappensNext:
      'Менеджер пришлёт уведомление о готовности к выдаче или данные машины доставки и закрывающие документы (УПД).',
    actionRequired: 'none',
    actionBadge: 'Ожидайте отгрузку',
    actionDescription:
      'Оплата учтена. Подготовьте доверенность на получение товара и ожидайте подтверждение даты доставки.',
    invoiceAvailable: true,
  },
  {
    id: 'completed',
    shortLabel: 'Выполнен',
    title: 'Заказ отгружен и завершён',
    badgeLabel: 'Выполнен',
    defaultPaymentStatus: 'paid',
    whatHappensNow:
      'Все 10 позиций отгружены и переданы покупателю. Счёт и история подбора сохранены в архиве кабинета.',
    whatHappensNext:
      'Заявка закрыта. Вы можете скачать копию счёта для бухгалтерии в любое время.',
    actionRequired: 'none',
    actionBadge: 'Заказ завершён',
    actionDescription:
      'Все этапы пройдены. Если потребуется повторная поставка тех же позиций, обратитесь к менеджеру с номером заявки №853933.',
    invoiceAvailable: true,
  },
];

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    tone: 'neutral' | 'warning' | 'info' | 'success';
  }
> = {
  not_invoiced: {
    label: 'Счёт не выставлен',
    shortLabel: 'Нет счёта',
    description: 'Счёт будет сформирован после подбора позиций у поставщиков.',
    tone: 'neutral',
  },
  unpaid: {
    label: 'Ожидает оплаты',
    shortLabel: 'Не оплачен',
    description: 'Счёт выставлен, оплата ещё не поступила в учётную систему.',
    tone: 'warning',
  },
  partially_paid: {
    label: 'Оплачен частично',
    shortLabel: 'Частично оплачен',
    description:
      'Поступила оплата по предварительному счёту за 9 позиций; доплата потребуется после оценки оставшейся позиции.',
    tone: 'info',
  },
  paid: {
    label: 'Оплачен полностью',
    shortLabel: 'Оплачен',
    description: 'Средства поступили и зачтены по счёту DEMO-853933.',
    tone: 'success',
  },
};

export function getStageDefinition(stage: OrderStage): StageDefinition {
  return ORDER_STAGES.find((s) => s.id === stage) ?? ORDER_STAGES[1];
}

export function getStageIndex(stage: OrderStage): number {
  return ORDER_STAGES.findIndex((s) => s.id === stage);
}

/**
 * Produces the items list for a given demonstration stage.
 * For the default stage ('partially_matched'), returns the exact unaltered items from order.json.
 */
export function buildItemsForStage(
  rawOrder: RawOrderData,
  stage: OrderStage
): OrderItem[] {
  if (stage === 'partially_matched') {
    return rawOrder.items;
  }

  if (stage === 'received') {
    return rawOrder.items.map((item) => ({
      ...item,
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
      status: 'pending',
      isDemoSimulation: true,
    }));
  }

  // For 'ready_for_approval', 'in_fulfillment', 'completed':
  // Simulate that the 10th pending item has been matched in the demo scenario.
  return rawOrder.items.map((item) => {
    if (item.status === 'pending') {
      const unitPriceKopecks = 164000; // 1 640 ₽ demo estimate for DN160/110 45° tee
      return {
        ...item,
        supplierName:
          'Тройник ПВХ переходной для наружной канализации DN160/110, 45° (демо-подбор)',
        supplierSku: 'DEMO-010',
        unitPriceKopecks,
        lineTotalKopecks: unitPriceKopecks * item.quantity,
        shippingEta: '2-3 рабочих дня после оплаты',
        status: 'matched',
        isDemoSimulation: true,
      };
    }
    return item;
  });
}

/**
 * Returns contextual guidance when payment status is changed independently of the processing stage.
 */
export function getCombinedActionGuidance(
  stage: OrderStage,
  paymentStatus: PaymentStatus,
  pendingCount: number
): {
  badge: string;
  description: string;
  tone: 'neutral' | 'warning' | 'info' | 'success';
} {
  if (stage === 'received') {
    return {
      badge: 'Действий не требуется',
      description:
        'Менеджер только принял заявку и запрашивает предложения у поставщиков. Оплата пока недоступна.',
      tone: 'neutral',
    };
  }

  if (stage === 'partially_matched') {
    if (paymentStatus === 'partially_paid' || paymentStatus === 'paid') {
      return {
        badge: 'Оплата учтена, ждём 1 позицию',
        description:
          'Оплата за подобранные 9 позиций зафиксирована. Менеджер завершает подбор оставшейся позиции — после этого выставим доплату или отдельный счёт.',
        tone: 'info',
      };
    }
    return {
      badge: 'Можно оплатить 9 позиций или подождать',
      description:
        'Счёт DEMO-853933 на 9 подобранных позиций уже доступен. Вы можете запустить оплату сейчас или дождаться подбора оставшейся позиции.',
      tone: 'warning',
    };
  }

  if (stage === 'ready_for_approval') {
    if (paymentStatus === 'paid') {
      return {
        badge: 'Оплата получена, готовим отгрузку',
        description:
          'Средства зачислены. Менеджер переводит заказ на склад для комплектации.',
        tone: 'success',
      };
    }
    if (paymentStatus === 'partially_paid') {
      return {
        badge: 'Требуется доплата остатка',
        description:
          'Все 10 позиций подобраны, но счёт оплачен частично. Оплатите остаток, чтобы запустить отгрузку всех позиций.',
        tone: 'warning',
      };
    }
    return {
      badge: 'Требуется проверка и оплата',
      description:
        'Все 10 позиций подобраны. Проверьте аналоги поставщика, сверьте реквизиты и оплатите счёт для запуска отгрузки.',
      tone: 'warning',
    };
  }

  if (stage === 'in_fulfillment') {
    if (paymentStatus !== 'paid') {
      return {
        badge: 'Отгрузка по гарантии / постоплате',
        description:
          pendingCount > 0
            ? 'Часть позиций передана в отгрузку, оставшиеся уточняются.'
            : 'Заказ передан в комплектацию, но в системе оплаты счёт ещё не отмечен как полностью оплаченный.',
        tone: 'info',
      };
    }
    return {
      badge: 'Ожидайте уведомление об отгрузке',
      description:
        'Оплата подтверждена, заказ в работе на складе. Подготовьте доверенность для приёмки.',
      tone: 'info',
    };
  }

  return {
    badge: 'Заказ завершён',
    description:
      'Все позиции переданы покупателю, документы доступны для скачивания в любое время.',
    tone: 'success',
  };
}
