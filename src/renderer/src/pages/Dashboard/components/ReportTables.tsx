import { useMemo, useState } from 'react'
import { FiChevronDown, FiSearch } from 'react-icons/fi'
import { emptyTotals, expense, MONTHS, type Totals, type YearSummary } from '../dashboardData'
import { costs, money, number } from '../reportFormat'

interface Props {
  summary: YearSummary
  comparison?: YearSummary
  year: number
  comparisonYear?: number
}

function ValueCells({
  totals = emptyTotals(),
  future = false
}: {
  totals?: Totals
  future?: boolean
}): JSX.Element {
  if (future)
    return (
      <td colSpan={7} className="dashboard-future">
        Período ainda não iniciado
      </td>
    )
  return (
    <>
      <td>{number(totals.count)}</td>
      <td className={totals.count > totals.markedReturned ? 'dashboard-pending-value' : undefined}>
        {number(totals.count - totals.markedReturned)}
      </td>
      {costs.map(({ key }) => (
        <td key={key}>{money(totals[key])}</td>
      ))}
      <td className="dashboard-total-value">{money(expense(totals))}</td>
    </>
  )
}

function Headers({ title, compare }: { title: string; compare: boolean }): JSX.Element {
  return (
    <thead>
      <tr>
        <th scope="col">{title}</th>
        {compare && <th scope="col">Ano</th>}
        <th scope="col">Atendimentos</th>
        <th scope="col">Sem devolução</th>
        {costs.map(({ label }) => (
          <th key={label} scope="col">
            {label}
          </th>
        ))}
        <th scope="col">Gasto total</th>
      </tr>
    </thead>
  )
}

export function HouseReport({ summary, comparison, year, comparisonYear }: Props): JSX.Element {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('expense')
  const rows = useMemo(() => {
    const current = new Map(summary.units.map((unit) => [unit.id, unit]))
    const previous = new Map(comparison?.units.map((unit) => [unit.id, unit]))
    const normalized = search
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR')
      .trim()
    return [...new Set([...current.keys(), ...previous.keys()])]
      .map((id) => ({
        id,
        name: (current.get(id) || previous.get(id))!.name,
        current: current.get(id),
        previous: previous.get(id)
      }))
      .filter((row) =>
        row.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLocaleLowerCase('pt-BR')
          .includes(normalized)
      )
      .sort((a, b) => {
        const value = (row: typeof a): number =>
          !row.current
            ? 0
            : sort === 'count'
              ? row.current.count
              : sort === 'pending'
                ? row.current.count - row.current.markedReturned
                : expense(row.current)
        return (sort === 'name' ? 0 : value(b) - value(a)) || a.name.localeCompare(b.name, 'pt-BR')
      })
  }, [summary, comparison, search, sort])
  return (
    <section
      className="dashboard-report-section"
      id="dashboard-atendimentos-chart"
      aria-labelledby="house-report-title"
    >
      <div className="dashboard-section-heading dashboard-house-heading">
        <div>
          <h2 id="house-report-title">Por casa de oração</h2>
          <p>Atendimentos, devoluções e composição dos gastos no período.</p>
        </div>
        <div className="dashboard-table-tools">
          <label className="dashboard-search">
            <FiSearch aria-hidden="true" />
            <input
              aria-label="Buscar casa nesta tabela"
              placeholder="Buscar casa de oração"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="dashboard-sort">
            <span>Ordenar por</span>
            <select
              aria-label="Ordenar casas por"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="expense">Maior gasto</option>
              <option value="count">Mais atendimentos</option>
              <option value="pending">Mais sem devolução</option>
              <option value="name">Nome</option>
            </select>
          </label>
        </div>
      </div>
      <div
        className="dashboard-table-scroll"
        role="region"
        aria-label="Valores por casa de oração; role horizontalmente para ver todas as colunas"
        tabIndex={0}
      >
        <table className="dashboard-table">
          <caption className="dashboard-sr-only">
            Relatório por casa de oração em {year}
            {comparison ? ` e ${comparisonYear}` : ''}
          </caption>
          <Headers title="Casa de oração" compare={!!comparison} />
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={comparison ? 9 : 8} className="dashboard-table-empty">
                  Nenhuma casa encontrada. Tente outro nome.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <ReportRows
                key={row.id}
                label={row.name}
                current={row.current}
                previous={row.previous}
                year={year}
                comparisonYear={comparisonYear}
                compare={!!comparison}
              />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total do período</th>
              {comparison && <td>{year}</td>}
              <ValueCells totals={summary.total} />
            </tr>
            {comparison && (
              <tr className="dashboard-comparison-row">
                <th scope="row">Total comparado</th>
                <td>{comparisonYear}</td>
                <ValueCells totals={comparison.total} />
              </tr>
            )}
          </tfoot>
        </table>
      </div>
      <p className="dashboard-table-note">
        {number(rows.length)} {rows.length === 1 ? 'casa exibida' : 'casas exibidas'}. Vínculo
        conforme o cadastro atual do prontuário. O total do período inclui todas as casas do filtro
        principal.
      </p>
    </section>
  )
}

function ReportRows({
  label,
  current,
  previous,
  year,
  comparisonYear,
  compare,
  future,
  previousFuture
}: {
  label: string
  current?: Totals
  previous?: Totals
  year: number
  comparisonYear?: number
  compare: boolean
  future?: boolean
  previousFuture?: boolean
}): JSX.Element {
  return (
    <>
      <tr>
        <th scope="row">{label}</th>
        {compare && <td>{year}</td>}
        <ValueCells totals={current} future={future} />
      </tr>
      {compare && (
        <tr className="dashboard-comparison-row">
          <th scope="row">
            {label}
            <span className="dashboard-sr-only">, comparação</span>
          </th>
          <td>{comparisonYear}</td>
          <ValueCells totals={previous} future={previousFuture} />
        </tr>
      )}
    </>
  )
}

export function MonthlyReport({ summary, comparison, year, comparisonYear }: Props): JSX.Element {
  return (
    <details className="dashboard-monthly-detail" id="dashboard-monthly-detail">
      <summary>
        <div>
          <h2>Detalhamento mensal</h2>
          <p>Confira cada valor dos gráficos e as devoluções mês a mês.</p>
        </div>
        <FiChevronDown aria-hidden="true" />
      </summary>
      <div
        className="dashboard-table-scroll"
        role="region"
        aria-label="Detalhamento mensal; role horizontalmente para ver todas as colunas"
        tabIndex={0}
      >
        <table className="dashboard-table">
          <caption className="dashboard-sr-only">
            Valores mensais de {year}
            {comparison ? ` e ${comparisonYear}` : ''}
          </caption>
          <Headers title="Mês" compare={!!comparison} />
          <tbody>
            {MONTHS.map((month, i) => (
              <ReportRows
                key={month}
                label={month}
                current={summary.months[i]}
                previous={comparison?.months[i]}
                year={year}
                comparisonYear={comparisonYear}
                compare={!!comparison}
                future={i > summary.lastMonth}
                previousFuture={comparison ? i > comparison.lastMonth : false}
              />
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total do período</th>
              {comparison && <td>{year}</td>}
              <ValueCells totals={summary.total} />
            </tr>
            {comparison && (
              <tr className="dashboard-comparison-row">
                <th scope="row">Total comparado</th>
                <td>{comparisonYear}</td>
                <ValueCells totals={comparison.total} />
              </tr>
            )}
          </tfoot>
        </table>
      </div>
    </details>
  )
}
