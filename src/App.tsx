import {
  Download,
  FileCheck2,
  HelpCircle,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import rawOrderJson from './data/order.json';
import { DemoBar } from './components/DemoBar';
import { ItemsTable } from './components/ItemsTable';
import { OrderSummaryCards } from './components/OrderSummaryCards';
import { StatusTimeline } from './components/StatusTimeline';
import { computeOrderSummary } from './lib/format';
import {
  buildItemsForStage,
  getStageDefinition,
  ORDER_STAGES,
  PAYMENT_STATUS_META,
} from './lib/scenarios';
import type { OrderStage, PaymentStatus, RawOrderData } from './types/order';

const RAW_ORDER = rawOrderJson as RawOrderData;

export default function App() {
  // Default state strictly matches order.json: 9/10 matched, 131 786 ₽, unpaid.
  const [stage, setStage] = useState<OrderStage>('partially_matched');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [showStatusGuide, setShowStatusGuide] = useState(false);

  const items = useMemo(() => buildItemsForStage(RAW_ORDER, stage), [stage]);
  const summary = useMemo(() => computeOrderSummary(items), [items]);
  const stageDef = getStageDefinition(stage);
  const paymentMeta = PAYMENT_STATUS_META[paymentStatus];

  const pdfHref = `${import.meta.env.BASE_URL}materials/${RAW_ORDER.invoice.filename}`;

  const handleSelectStage = (nextStage: OrderStage) => {
    setStage(nextStage);
    const nextDef = getStageDefinition(nextStage);
    setPaymentStatus(nextDef.defaultPaymentStatus);
  };

  const handleReset = () => {
    setStage('partially_matched');
    setPaymentStatus('unpaid');
  };

  const isDefault = stage === 'partially_matched' && paymentStatus === 'unpaid';

  const stageBadgeClass =
    stage === 'completed'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : stage === 'in_fulfillment'
        ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
        : stage === 'ready_for_approval'
          ? 'bg-blue-50 text-blue-800 border-blue-200'
          : stage === 'partially_matched'
            ? 'bg-blue-50 text-blue-800 border-blue-200'
            : 'bg-slate-100 text-slate-700 border-slate-200';

  const paymentBadgeClass =
    paymentMeta.tone === 'success'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : paymentMeta.tone === 'warning'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : paymentMeta.tone === 'info'
          ? 'bg-sky-50 text-sky-800 border-sky-200'
          : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Prototype Scenario Switcher */}
      <DemoBar
        stage={stage}
        paymentStatus={paymentStatus}
        onSelectStage={handleSelectStage}
        onSelectPayment={setPaymentStatus}
        onReset={handleReset}
        isDefault={isDefault}
      />

      {/* Top Portal Header */}
      <header className="bg-white border-b border-slate-200/90 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <FileCheck2 className="w-4 h-4 text-blue-600" />
                  Кабинет покупателя
                </span>
                <span className="text-slate-300">/</span>
                <span>Заявка на поставку</span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                  Заявка №&nbsp;{RAW_ORDER.number}
                </h1>

                {/* Two clearly separated statuses: Order Processing vs Payment */}
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${stageBadgeClass}`}
                  title="Этап обработки заявки менеджером и складом"
                >
                  <span className="text-[10px] uppercase tracking-wider opacity-65">
                    Обработка:
                  </span>
                  {stageDef.badgeLabel}
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${paymentBadgeClass}`}
                  title="Независимый статус оплаты счёта"
                >
                  <span className="text-[10px] uppercase tracking-wider opacity-65">
                    Оплата:
                  </span>
                  {paymentMeta.shortLabel}
                </span>
              </div>
            </div>

            {/* Primary Header Action */}
            <div className="flex items-center gap-2.5 shrink-0">
              {stageDef.invoiceAvailable ? (
                <a
                  href={pdfHref}
                  download={RAW_ORDER.invoice.filename}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition-colors w-full sm:w-auto"
                >
                  <Download className="w-4 h-4" />
                  Скачать счёт {RAW_ORDER.invoice.number}
                </a>
              ) : (
                <span className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-sm font-medium border border-slate-200 w-full sm:w-auto">
                  Счёт формируется
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Status Lifecycle & Next Step */}
        <StatusTimeline
          stage={stage}
          paymentStatus={paymentStatus}
          summary={summary}
        />

        {/* Key Metrics, Shipping ETA & Payer Requisites */}
        <OrderSummaryCards
          stage={stage}
          paymentStatus={paymentStatus}
          summary={summary}
          payer={RAW_ORDER.payer}
          invoice={RAW_ORDER.invoice}
          rawTotalKopecks={RAW_ORDER.totalKopecks}
          pdfHref={pdfHref}
        />

        {/* Order Positions Table / Mobile Cards */}
        <ItemsTable items={items} summary={summary} />

        {/* Collapsible Status Guide for clarity */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setShowStatusGuide((v) => !v)}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
            aria-expanded={showStatusGuide}
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4.5 h-4.5 text-blue-600 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Как устроены статусы заявки и оплата
                </div>
                <div className="text-xs text-slate-500">
                  Краткая памятка по этапам обработки, частичному подбору и счёту
                </div>
              </div>
            </div>
            {showStatusGuide ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {showStatusGuide && (
            <div className="px-5 sm:px-6 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-600 leading-relaxed">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2">
                  Этапы обработки заявки
                </h3>
                <ol className="space-y-2">
                  {ORDER_STAGES.map((s, idx) => (
                    <li key={s.id} className="flex gap-2">
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {idx + 1}.
                      </span>
                      <div>
                        <span className="font-semibold text-slate-900">
                          {s.shortLabel}:
                        </span>{' '}
                        {s.whatHappensNow}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800 mb-2">
                  Почему оплата отображается отдельно
                </h3>
                <p>
                  В B2B-закупках обработка заявки и финансовый расчёт не всегда совпадают
                  по времени: покупатель может оплатить предварительный счёт за уже
                  подобранные позиции (например, 9 из 10), чтобы запустить их отгрузку,
                  пока менеджер уточняет последнюю позицию, либо получить отгрузку по
                  постоплате. Поэтому статус оплаты всегда вынесен независимым бейджем.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer with training notice */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              Все реквизиты и документы учебные · {RAW_ORDER.invoice.note}
            </span>
          </div>
          <div className="text-slate-400">
            Прототип кабинета покупателя · Заявка №{RAW_ORDER.number}
          </div>
        </div>
      </footer>
    </div>
  );
}
