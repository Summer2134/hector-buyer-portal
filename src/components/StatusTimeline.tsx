import {
  Check,
  Clock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  getCombinedActionGuidance,
  getStageDefinition,
  getStageIndex,
  ORDER_STAGES,
} from '../lib/scenarios';
import type { ComputedOrderSummary, OrderStage, PaymentStatus } from '../types/order';

interface StatusTimelineProps {
  stage: OrderStage;
  paymentStatus: PaymentStatus;
  summary: ComputedOrderSummary;
}

export function StatusTimeline({
  stage,
  paymentStatus,
  summary,
}: StatusTimelineProps) {
  const currentIdx = getStageIndex(stage);
  const stageDef = getStageDefinition(stage);
  const guidance = getCombinedActionGuidance(stage, paymentStatus, summary.pendingCount);

  const actionToneClasses = {
    neutral: 'bg-slate-50 border-slate-200 text-slate-700',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
    info: 'bg-blue-50 border-blue-200 text-blue-900',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
  }[guidance.tone];

  const actionPillClasses = {
    neutral: 'bg-slate-200/80 text-slate-700',
    warning: 'bg-amber-200/70 text-amber-950',
    info: 'bg-blue-200/70 text-blue-950',
    success: 'bg-emerald-200/70 text-emerald-950',
  }[guidance.tone];

  const ActionIcon =
    guidance.tone === 'warning'
      ? AlertCircle
      : guidance.tone === 'success'
        ? CheckCircle2
        : Info;

  return (
    <section
      aria-label="Статус обработки заявки"
      className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
    >
      {/* Top progress header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Этап обработки заявки
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-0.5">
              {stageDef.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="text-right">
              <div className="text-xs text-slate-500">Подбор номенклатуры</div>
              <div className="text-sm font-semibold text-slate-900 tabular-nums">
                {summary.matchedCount} из {summary.totalCount} позиций ({summary.progressPercent}%)
              </div>
            </div>
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  summary.isFinalTotal ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${summary.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Horizontal Stepper (Desktop) / Compact Vertical Stepper (Mobile) */}
        <ol className="hidden md:grid md:grid-cols-5 gap-2">
          {ORDER_STAGES.map((step, index) => {
            const isCompleted = index < currentIdx;
            const isCurrent = index === currentIdx;
            return (
              <li key={step.id} className="relative flex flex-col">
                <div className="flex items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                          ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                    ) : isCurrent ? (
                      <Clock className="w-3.5 h-3.5" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  {index < ORDER_STAGES.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 mx-2 rounded-full ${
                        index < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
                <div className="mt-2 pr-2">
                  <div
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-blue-700'
                        : isCompleted
                          ? 'text-slate-800'
                          : 'text-slate-400'
                    }`}
                  >
                    {step.shortLabel}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {isCompleted ? 'Пройден' : isCurrent ? 'Текущий этап' : 'Далее'}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Mobile Stepper */}
        <ol className="md:hidden space-y-2.5">
          {ORDER_STAGES.map((step, index) => {
            const isCompleted = index < currentIdx;
            const isCurrent = index === currentIdx;
            return (
              <li key={step.id} className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : index + 1}
                </div>
                <span
                  className={`text-sm ${
                    isCurrent
                      ? 'font-semibold text-blue-700'
                      : isCompleted
                        ? 'font-medium text-slate-700'
                        : 'text-slate-400'
                  }`}
                >
                  {step.shortLabel}
                </span>
                {isCurrent && (
                  <span className="ml-auto text-[11px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                    Сейчас
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Contextual explanation: Now / Next / Buyer Action */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4 bg-slate-50/50">
        <div className="rounded-xl bg-white border border-slate-200/80 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Что происходит сейчас
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {stageDef.whatHappensNow}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200/80 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            Что будет дальше
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {stageDef.whatHappensNext}
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${actionToneClasses}`}>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Действие покупателя
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${actionPillClasses}`}
            >
              <ActionIcon className="w-3 h-3" />
              {guidance.badge}
            </span>
          </div>
          <p className="text-sm leading-relaxed opacity-90">{guidance.description}</p>
        </div>
      </div>
    </section>
  );
}
