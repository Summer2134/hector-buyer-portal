import {
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Info,
  Mail,
  MapPin,
  Truck,
  AlertTriangle,
} from 'lucide-react';
import { useState } from 'react';
import { formatPositionsCount, formatRubFromKopecks } from '../lib/format';
import { getStageDefinition, PAYMENT_STATUS_META } from '../lib/scenarios';
import type {
  ComputedOrderSummary,
  InvoiceInfo,
  OrderStage,
  PayerInfo,
  PaymentStatus,
} from '../types/order';

interface OrderSummaryCardsProps {
  stage: OrderStage;
  paymentStatus: PaymentStatus;
  summary: ComputedOrderSummary;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  rawTotalKopecks: number;
  pdfHref: string;
}

export function OrderSummaryCards({
  stage,
  paymentStatus,
  summary,
  payer,
  invoice,
  rawTotalKopecks,
  pdfHref,
}: OrderSummaryCardsProps) {
  const [copied, setCopied] = useState(false);
  const stageDef = getStageDefinition(stage);
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus];
  const isSimulated10th = stage !== 'partially_matched' && stage !== 'received';

  const handleCopyRequisites = async () => {
    const text = [
      payer.name,
      `ИНН: ${payer.inn}`,
      `КПП: ${payer.kpp}`,
      `Адрес: ${payer.address}`,
      `Email: ${payer.email}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <section
      aria-label="Сводка по сумме, срокам и реквизитам"
      className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5"
    >
      {/* Card 1: Total & Invoice */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {summary.matchedCount === 0
                ? 'Стоимость заказа'
                : summary.isFinalTotal
                  ? 'Итого по заявке'
                  : 'Предварительный итог'}
            </span>
            <span
              className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                paymentMeta.tone === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : paymentMeta.tone === 'warning'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : paymentMeta.tone === 'info'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {paymentMeta.label}
            </span>
          </div>

          <div className="mt-3">
            {summary.matchedCount === 0 ? (
              <div className="text-2xl sm:text-3xl font-bold text-slate-400">
                Идёт расчёт
              </div>
            ) : (
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  {formatRubFromKopecks(summary.matchedTotalKopecks)}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  за {summary.matchedCount} из {summary.totalCount} позиций
                </span>
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Учебная сумма; отдельное начисление НДС не предусмотрено
            </p>
          </div>

          {/* Explicit warning why total may change */}
          {summary.pendingCount > 0 && summary.matchedCount > 0 && (
            <div className="mt-3.5 rounded-xl bg-amber-50 border border-amber-200/90 p-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed">
                <span className="font-semibold">Итог может измениться:</span>{' '}
                {formatPositionsCount(summary.pendingCount)} ещё в подборе и не входит в
                текущую сумму. После оценки обновим итог и выставим финальный счёт.
              </div>
            </div>
          )}

          {isSimulated10th && (
            <div className="mt-3.5 rounded-xl bg-blue-50 border border-blue-200/80 p-3 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-900 leading-relaxed">
                В демо-сценарии 10-я позиция условно оценена (+6 560 ₽ к учебному счёту{' '}
                {formatRubFromKopecks(rawTotalKopecks)}). PDF-файл ниже остаётся исходным
                учебным счётом на 9 позиций.
              </div>
            </div>
          )}
        </div>

        {/* Invoice block */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2.5">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              Счёт {invoice.number}
            </span>
            <span className="text-[11px] text-slate-400">PDF · учебный</span>
          </div>

          {stageDef.invoiceAvailable ? (
            <div className="flex flex-wrap gap-2">
              <a
                href={pdfHref}
                download={invoice.filename}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" />
                Скачать счёт PDF
              </a>
              <a
                href={pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-sm font-medium transition-colors"
                title="Открыть учебный счёт в новой вкладке"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="sr-only sm:not-sr-only">Открыть</span>
              </a>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-500 text-center">
              Счёт появится сразу после подбора позиций у поставщиков
            </div>
          )}
        </div>
      </div>

      {/* Card 2: Shipping Schedule Summary */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Сроки отгрузки
            </span>
            <Truck className="w-4 h-4 text-slate-400" />
          </div>

          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {stage === 'in_fulfillment'
              ? 'Заказ передан в комплектацию. Позиции сгруппированы по срокам готовности:'
              : stage === 'completed'
                ? 'Все партии отгружены покупателю в рамках плановых сроков:'
                : 'Ориентировочные сроки готовности позиций отсчитываются после поступления оплаты:'}
          </p>

          <ul className="mt-3.5 space-y-2.5">
            {summary.shippingGroups.map((group) => (
              <li
                key={group.eta}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                  group.isPending
                    ? 'bg-amber-50/70 border-amber-200/80'
                    : 'bg-slate-50/80 border-slate-200/70'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-xs font-semibold ${
                      group.isPending ? 'text-amber-900' : 'text-slate-800'
                    }`}
                  >
                    {group.eta}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      group.isPending ? 'text-amber-700' : 'text-slate-500'
                    }`}
                  >
                    {group.isPending
                      ? 'Уточняем наличие у поставщика'
                      : 'Отгрузка со склада поставщика'}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold tabular-nums px-2.5 py-1 rounded-lg ${
                    group.isPending
                      ? 'bg-amber-200/70 text-amber-950'
                      : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  {formatPositionsCount(group.count)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
          При необходимости возможна отгрузка двумя партиями по мере готовности склада.
        </div>
      </div>

      {/* Card 3: Buyer / Payer Requisites */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Покупатель и плательщик
            </span>
            <button
              type="button"
              onClick={handleCopyRequisites}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 px-2 py-1 rounded-lg transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Копировать
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-semibold text-slate-900 leading-snug">
                {payer.name}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                <span>
                  <span className="text-slate-400">ИНН</span> {payer.inn}
                </span>
                <span>
                  <span className="text-slate-400">КПП</span> {payer.kpp}
                </span>
              </div>
            </div>
          </div>

          <dl className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <dd>{payer.address}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <dd className="break-all">{payer.email}</dd>
            </div>
          </dl>
        </div>

        {payer.isFictional && (
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {payer.note}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
