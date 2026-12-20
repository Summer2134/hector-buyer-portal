import { RotateCcw, SlidersHorizontal, ChevronUp, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { ORDER_STAGES, PAYMENT_STATUS_META } from '../lib/scenarios';
import type { OrderStage, PaymentStatus } from '../types/order';

interface DemoBarProps {
  stage: OrderStage;
  paymentStatus: PaymentStatus;
  onSelectStage: (stage: OrderStage) => void;
  onSelectPayment: (status: PaymentStatus) => void;
  onReset: () => void;
  isDefault: boolean;
}

const PAYMENT_OPTIONS: PaymentStatus[] = [
  'not_invoiced',
  'unpaid',
  'partially_paid',
  'paid',
];

export function DemoBar({
  stage,
  paymentStatus,
  onSelectStage,
  onSelectPayment,
  onReset,
  isDefault,
}: DemoBarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Демо-переключатель состояний
            </span>
            <span className="text-slate-400 hidden md:inline">
              Оцените, как меняется интерфейс на каждом этапе обработки и при разных статусах оплаты
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isDefault && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Исходные данные
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white px-2 py-1 rounded-md transition-colors cursor-pointer"
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <>
                  Развернуть <ChevronDown className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Свернуть <ChevronUp className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="mt-3 pt-3 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 shrink-0">
                Этап заявки:
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Этап обработки заявки">
                {ORDER_STAGES.map((s, idx) => {
                  const active = s.id === stage;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectStage(s.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/60'
                          : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {idx + 1}. {s.shortLabel}
                      {s.isDefaultDataset && (
                        <span className="ml-1 text-[10px] opacity-75">(order.json)</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 shrink-0">
                Оплата (отдельно):
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Статус оплаты">
                {PAYMENT_OPTIONS.map((p) => {
                  const active = p === paymentStatus;
                  const meta = PAYMENT_STATUS_META[p];
                  const disabled = stage === 'received' && p !== 'not_invoiced';
                  return (
                    <button
                      key={p}
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelectPayment(p)}
                      title={
                        disabled
                          ? 'На этапе «Принята» счёт ещё не сформирован'
                          : meta.description
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        disabled
                          ? 'bg-slate-800/40 text-slate-600 cursor-not-allowed'
                          : active
                            ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400/60 cursor-pointer'
                            : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer'
                      }`}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
