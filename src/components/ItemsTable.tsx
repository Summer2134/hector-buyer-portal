import {
  CheckCircle2,
  Clock,
  CornerDownRight,
  Search,
  Package,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatPositionsCount, formatRubFromKopecks } from '../lib/format';
import type { ComputedOrderSummary, OrderItem } from '../types/order';

interface ItemsTableProps {
  items: OrderItem[];
  summary: ComputedOrderSummary;
}

type StatusFilter = 'all' | 'matched' | 'pending';

export function ItemsTable({ items, summary }: ItemsTableProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'matched' && item.status !== 'matched') return false;
      if (filter === 'pending' && item.status !== 'pending') return false;
      if (!q) return true;
      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false) ||
        String(item.id) === q
      );
    });
  }, [items, filter, query]);

  return (
    <section
      aria-label="Товарные позиции заявки"
      className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Товарные позиции заявки
            </h2>
            <span className="text-xs font-semibold tabular-nums bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
              {items.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Для каждой строки показан ваш исходный запрос и подобранный аналог поставщика с ценой и сроком отгрузки
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Status filter pills */}
          <div
            className="inline-flex rounded-xl bg-slate-100 p-1 self-start"
            role="tablist"
            aria-label="Фильтр позиций по статусу"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Все <span className="ml-1 text-slate-400 tabular-nums">{summary.totalCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'matched'}
              onClick={() => setFilter('matched')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                filter === 'matched'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Подобраны{' '}
              <span className="ml-1 text-slate-400 tabular-nums">{summary.matchedCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'pending'}
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                filter === 'pending'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              В подборе{' '}
              <span
                className={`ml-1 tabular-nums ${
                  summary.pendingCount > 0 ? 'text-amber-600 font-semibold' : 'text-slate-400'
                }`}
              >
                {summary.pendingCount}
              </span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или артикулу..."
              aria-label="Поиск по товарным позициям"
              className="w-full sm:w-64 pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty state when filtered out */}
      {filteredItems.length === 0 ? (
        <div className="p-10 text-center">
          <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-medium text-slate-700">Позиции не найдены</div>
          <p className="text-xs text-slate-500 mt-1">
            Попробуйте сбросить фильтр или изменить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            Показать все позиции
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-6 pr-3 w-12">№</th>
                  <th className="py-3 px-3">Запрос покупателя → Предложение поставщика</th>
                  <th className="py-3 px-3 text-right w-24">Кол-во</th>
                  <th className="py-3 px-3 text-right w-32">Цена за ед.</th>
                  <th className="py-3 px-3 text-right w-36">Сумма</th>
                  <th className="py-3 pl-3 pr-6 w-52">Срок отгрузки</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';
                  return (
                    <tr
                      key={item.id}
                      className={
                        isPending
                          ? 'bg-amber-50/60 hover:bg-amber-50/90 transition-colors'
                          : 'hover:bg-slate-50/70 transition-colors'
                      }
                    >
                      <td
                        className={`py-4 pl-6 pr-3 align-top text-xs font-semibold tabular-nums ${
                          isPending
                            ? 'text-amber-800 border-l-4 border-l-amber-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.id}
                      </td>

                      {/* Client name -> Supplier match */}
                      <td className="py-4 px-3 align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Ваш запрос
                            </span>
                            <div className="text-sm font-semibold text-slate-900 leading-snug mt-0.5">
                              {item.clientName}
                            </div>
                          </div>
                          {isPending ? (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 px-2.5 py-0.5 text-[11px] font-semibold">
                              <Clock className="w-3 h-3" />
                              Ожидает подбора
                            </span>
                          ) : (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              Подобрано
                            </span>
                          )}
                        </div>

                        {/* Supplier mapping block */}
                        <div className="mt-2.5 flex items-start gap-2 pl-1">
                          <CornerDownRight
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isPending ? 'text-amber-500' : 'text-blue-500'
                            }`}
                          />
                          {isPending ? (
                            <div className="text-xs text-amber-900/90 leading-relaxed">
                              <span className="font-semibold">
                                Идёт подбор у поставщиков.
                              </span>{' '}
                              Позиция не бесплатна — цена и срок отгрузки появятся после
                              ответа поставщика, сейчас в предварительный счёт не включена.
                            </div>
                          ) : (
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                                  Предложение поставщика
                                </span>
                                {item.supplierSku && (
                                  <span className="font-mono text-[11px] text-slate-500 bg-slate-100 border border-slate-200/80 px-1.5 py-0.2 rounded">
                                    {item.supplierSku}
                                  </span>
                                )}
                                {item.isDemoSimulation && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    Демо-подбор
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-slate-700 leading-snug mt-0.5">
                                {item.supplierName}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Quantity */}
                      <td className="py-4 px-3 align-top text-right whitespace-nowrap">
                        <span className="text-sm font-medium text-slate-900 tabular-nums">
                          {item.quantity} {item.unit}
                        </span>
                      </td>

                      {/* Unit Price */}
                      <td className="py-4 px-3 align-top text-right whitespace-nowrap">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="inline-block text-xs font-medium text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                            Уточняется
                          </span>
                        ) : (
                          <span className="text-sm text-slate-700 tabular-nums">
                            {formatRubFromKopecks(item.unitPriceKopecks)}
                          </span>
                        )}
                      </td>

                      {/* Line Total */}
                      <td className="py-4 px-3 align-top text-right whitespace-nowrap">
                        {isPending || item.lineTotalKopecks === null ? (
                          <div className="flex flex-col items-end">
                            <span className="text-xs font-semibold text-amber-900">
                              Не в итоге
                            </span>
                            <span className="text-[11px] text-amber-700">
                              ожидает цены
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm font-semibold text-slate-900 tabular-nums">
                            {formatRubFromKopecks(item.lineTotalKopecks)}
                          </span>
                        )}
                      </td>

                      {/* Shipping ETA */}
                      <td className="py-4 pl-3 pr-6 align-top">
                        {isPending || !item.shippingEta ? (
                          <span className="text-xs text-amber-800">
                            Срок уточняется
                          </span>
                        ) : (
                          <span
                            className={`inline-block text-xs leading-snug px-2.5 py-1 rounded-lg ${
                              item.shippingEta.includes('5-7')
                                ? 'bg-indigo-50 text-indigo-800 border border-indigo-200/70'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {item.shippingEta}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden divide-y divide-slate-200/80">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <article
                  key={item.id}
                  className={`p-4 ${
                    isPending
                      ? 'bg-amber-50/60 border-l-4 border-l-amber-400'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      Позиция #{item.id}
                    </span>
                    {isPending ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 px-2.5 py-0.5 text-[11px] font-semibold">
                        <Clock className="w-3 h-3" />
                        Ожидает подбора
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Подобрано
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Ваш запрос
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug mt-0.5">
                      {item.clientName}
                    </h3>
                  </div>

                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-slate-50/90 border border-slate-200/70 p-3">
                    <CornerDownRight
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isPending ? 'text-amber-500' : 'text-blue-500'
                      }`}
                    />
                    {isPending ? (
                      <p className="text-xs text-amber-900 leading-relaxed">
                        <span className="font-semibold">Идёт подбор у поставщиков.</span>{' '}
                        Позиция не бесплатна и пока не включена в предварительный итог и
                        счёт.
                      </p>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                            Поставщик
                          </span>
                          {item.supplierSku && (
                            <span className="font-mono text-[11px] text-slate-500 bg-white border border-slate-200 px-1.5 rounded">
                              {item.supplierSku}
                            </span>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700 leading-snug mt-0.5">
                          {item.supplierName}
                        </div>
                      </div>
                    )}
                  </div>

                  <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50/70 rounded-lg p-2">
                      <dt className="text-[10px] text-slate-400 uppercase">Кол-во</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums mt-0.5">
                        {item.quantity} {item.unit}
                      </dd>
                    </div>
                    <div className="bg-slate-50/70 rounded-lg p-2">
                      <dt className="text-[10px] text-slate-400 uppercase">Цена</dt>
                      <dd className="font-medium text-slate-800 tabular-nums mt-0.5">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="text-amber-800">Уточняется</span>
                        ) : (
                          formatRubFromKopecks(item.unitPriceKopecks)
                        )}
                      </dd>
                    </div>
                    <div className="bg-slate-50/70 rounded-lg p-2">
                      <dt className="text-[10px] text-slate-400 uppercase">Сумма</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums mt-0.5">
                        {isPending || item.lineTotalKopecks === null ? (
                          <span className="text-amber-800">Не в итоге</span>
                        ) : (
                          formatRubFromKopecks(item.lineTotalKopecks)
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-2.5 flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                    <span className="text-slate-400">Срок отгрузки:</span>
                    <span
                      className={
                        isPending
                          ? 'font-medium text-amber-800'
                          : 'font-medium text-slate-700'
                      }
                    >
                      {item.shippingEta ?? 'Уточняется'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Table Footer Summary */}
      <div className="bg-slate-50/90 border-t border-slate-200/80 px-5 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-600">
            {summary.pendingCount > 0 ? (
              <span>
                Подобрано{' '}
                <strong className="text-slate-900">
                  {summary.matchedCount} из {summary.totalCount}
                </strong>{' '}
                позиций ·{' '}
                <span className="text-amber-800 font-medium">
                  {formatPositionsCount(summary.pendingCount)} ожидает оценки (не включена
                  в итог)
                </span>
              </span>
            ) : (
              <span>
                Подобраны все{' '}
                <strong className="text-emerald-700">
                  {summary.totalCount} из {summary.totalCount}
                </strong>{' '}
                позиций заявки
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-2.5 sm:text-right">
            <span className="text-xs sm:text-sm font-medium text-slate-500">
              {summary.isFinalTotal
                ? 'Итого по заявке:'
                : 'Итого по оценённым позициям:'}
            </span>
            <span className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
              {summary.matchedCount === 0
                ? 'Идёт расчёт'
                : formatRubFromKopecks(summary.matchedTotalKopecks)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
