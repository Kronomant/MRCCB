import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, Skeleton } from '@chakra-ui/react'
import {
  FiAlertCircle,
  FiDownload,
  FiRefreshCw,
  FiTrendingDown,
  FiTrendingUp
} from 'react-icons/fi'
import { PageHeader } from '../../shared/components/PageHeader/Header'
import { PageContainer } from '../../shared/components/PageContainer/PageContainer'
import { useTutorialContext } from '../../contexts/TutorialContext'
import { useDashboardData } from '../../hooks/useDashboardData'
import { availableYears, expense, MONTHS, percentageChange, summarizeYear } from './dashboardData'
import { costs, exportReport, money, number, periodLabel } from './reportFormat'
import { AnnualChart } from './components/AnnualCharts'
import { HouseReport, MonthlyReport } from './components/ReportTables'
import './dashboard.scss'

function Comparison({
  current,
  previous,
  format = number,
  year
}: {
  current: number
  previous?: number
  format?: (value: number) => string
  year?: number
}): JSX.Element | null {
  if (previous === undefined) return null
  const change = percentageChange(current, previous)
  return (
    <span className="dashboard-comparison">
      {year}: {format(previous)}
      <span>
        {change === null
          ? 'Sem base percentual'
          : `${change > 0 ? '+' : ''}${change.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`}
      </span>
    </span>
  )
}

function SummaryMeasure({
  label,
  value,
  note,
  children,
  pending = false
}: {
  label: string
  value: string
  note: string
  children?: ReactNode
  pending?: boolean
}): JSX.Element {
  return (
    <div className={`dashboard-measure${pending ? ' dashboard-measure-pending' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
      <p>{note}</p>
      {children}
    </div>
  )
}

export const Dashboard = (): JSX.Element => {
  const data = useDashboardData()
  const { startFullTutorial, hasSeenTutorial } = useTutorialContext()
  const todayTimestamp = new Date().setHours(0, 0, 0, 0)
  const today = useMemo(() => new Date(todayTimestamp), [todayTimestamp])
  const currentYear = today.getFullYear()
  const [year, setYear] = useState(currentYear)
  const [compareYear, setCompareYear] = useState('')
  const [unity, setUnity] = useState('all')
  const [alignPeriods, setAlignPeriods] = useState(true)
  const comparisonYear = compareYear ? Number(compareYear) : undefined
  const includesCurrentYear = year === currentYear || comparisonYear === currentYear
  const samePeriod = !!comparisonYear && includesCurrentYear && alignPeriods
  const tutorialStarted = useRef(false)

  useEffect(() => {
    if (tutorialStarted.current) return
    tutorialStarted.current = true
    if (!hasSeenTutorial('sidebar') || !hasSeenTutorial('dashboard')) startFullTutorial('dashboard')
  }, [hasSeenTutorial, startFullTutorial])

  const { atendimentos, prontuarios, unities, reunions } = data
  const years = useMemo(
    () => availableYears(atendimentos, currentYear),
    [atendimentos, currentYear]
  )
  const summary = useMemo(
    () =>
      summarizeYear(
        { atendimentos, prontuarios, unities, reunions },
        year,
        unity,
        today,
        samePeriod
      ),
    [atendimentos, prontuarios, unities, reunions, year, unity, today, samePeriod]
  )
  const comparison = useMemo(
    () =>
      comparisonYear === undefined
        ? undefined
        : summarizeYear(
            { atendimentos, prontuarios, unities, reunions },
            comparisonYear,
            unity,
            today,
            samePeriod
          ),
    [atendimentos, prontuarios, unities, reunions, comparisonYear, unity, today, samePeriod]
  )
  const house =
    unity === 'all'
      ? 'Todas as casas de oração'
      : unities.find((u) => String(u.id) === unity)?.name || 'Sem casa vinculada'
  const pending = summary.total.count - summary.total.markedReturned
  const previousPending = comparison
    ? comparison.total.count - comparison.total.markedReturned
    : undefined
  const pendingRate = summary.total.count
    ? `${((pending / summary.total.count) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% dos atendimentos`
    : 'Nenhum atendimento no período'
  const exportCSV = (): void =>
    exportReport(
      [
        { year, summary },
        ...(comparison && comparisonYear ? [{ year: comparisonYear, summary: comparison }] : [])
      ],
      house
    )
  const reports = { summary, comparison, year, comparisonYear }
  const extremes = [
    {
      label: 'Mais atendimentos',
      months: summary.highestMonths,
      icon: <FiTrendingUp aria-hidden="true" />
    },
    {
      label: 'Menos atendimentos',
      months: summary.lowestMonths,
      icon: <FiTrendingDown aria-hidden="true" />
    }
  ]
  const dateLabel = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}`

  return (
    <PageContainer className="annual-dashboard" p={{ base: 4, md: 6 }}>
      <div className="dashboard-content">
        <div id="dashboard-header">
          <PageHeader
            title="Dashboard"
            description={
              <p className="dashboard-subtitle">
                Atendimentos, gastos e devoluções ao longo do ano.
              </p>
            }
          >
            <div className="dashboard-header-actions">
              <Button
                variant="ghost"
                onClick={() => void data.refresh()}
                disabled={data.isFetching}
                aria-label="Atualizar dashboard"
              >
                <FiRefreshCw aria-hidden="true" /> Atualizar
              </Button>
              <Button
                variant="outline"
                onClick={exportCSV}
                disabled={
                  data.isLoading ||
                  data.isError ||
                  (!summary.total.count && !comparison?.total.count)
                }
              >
                <FiDownload aria-hidden="true" /> Exportar CSV
              </Button>
            </div>
          </PageHeader>
        </div>

        <section
          className="dashboard-filters"
          id="dashboard-filters"
          aria-label="Filtros do relatório anual"
        >
          <label>
            Ano
            <select
              id="dashboard-year"
              value={year}
              onChange={(event) => {
                const nextYear = Number(event.target.value)
                setYear(nextYear)
                if (nextYear === comparisonYear) setCompareYear('')
              }}
            >
              {years.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comparar com
            <select value={compareYear} onChange={(event) => setCompareYear(event.target.value)}>
              <option value="">Nenhum</option>
              {years
                .filter((option) => option !== year)
                .map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
            </select>
          </label>
          <label className="dashboard-house-filter">
            Casa de oração
            <select value={unity} onChange={(event) => setUnity(event.target.value)}>
              <option value="all">Todas as casas de oração</option>
              {[...unities]
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
                .map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              <option value="unlinked">Sem casa vinculada</option>
            </select>
          </label>
        </section>

        {comparison && includesCurrentYear && (
          <label className="dashboard-align-period">
            <input
              type="checkbox"
              checked={alignPeriods}
              onChange={(event) => setAlignPeriods(event.target.checked)}
            />
            Comparar o mesmo período: até {dateLabel} nos dois anos
          </label>
        )}

        {data.isError ? (
          <div className="dashboard-state" role="alert">
            <FiAlertCircle aria-hidden="true" />
            <h2>Não foi possível carregar o dashboard</h2>
            <p>Verifique o acesso ao banco de dados e tente novamente.</p>
            <Button onClick={() => void data.refresh()} disabled={data.isFetching}>
              Tentar novamente
            </Button>
          </div>
        ) : data.isLoading ? (
          <div
            aria-busy="true"
            aria-label="Carregando relatório anual"
            className="dashboard-loading"
          >
            <Skeleton height="170px" />
            <Skeleton height="100px" />
            <Skeleton height="330px" />
          </div>
        ) : (
          <>
            <div className="dashboard-period" aria-live="polite" aria-atomic="true">
              <h2>Visão de {year}</h2>
              <p>
                {house} <span aria-hidden="true">·</span> {periodLabel(year, summary)}
                {year === currentYear ? ' · Ano em andamento' : ''}
              </p>
              {comparison && (
                <p>
                  Comparação: {periodLabel(comparisonYear!, comparison)}
                  {!samePeriod && includesCurrentYear
                    ? '. O ano vigente está em andamento; os totais cobrem períodos de durações diferentes.'
                    : ''}
                </p>
              )}
            </div>

            {summary.total.count === 0 && (!comparison || comparison.total.count === 0) && (
              <div className="dashboard-empty" role="status">
                <h3>Nenhum atendimento neste período</h3>
                <p>
                  Selecione outro ano ou casa de oração. Novos atendimentos aparecerão aqui após o
                  registro na reunião.
                </p>
              </div>
            )}

            <dl className="dashboard-measures" id="dashboard-summary">
              <SummaryMeasure
                label="Atendimentos no ano"
                value={number(summary.total.count)}
                note={`${number(summary.total.baskets)} cestas registradas no período`}
              >
                <Comparison
                  current={summary.total.count}
                  previous={comparison?.total.count}
                  year={comparisonYear}
                />
              </SummaryMeasure>
              <SummaryMeasure
                label="Gastos no ano"
                value={money(expense(summary.total))}
                note="Espécie + cartão + cestas + roupas"
              >
                <Comparison
                  current={expense(summary.total)}
                  previous={comparison ? expense(comparison.total) : undefined}
                  format={money}
                  year={comparisonYear}
                />
              </SummaryMeasure>
              <SummaryMeasure
                label="Sem devolução no ano"
                value={number(pending)}
                note={pendingRate}
                pending={pending > 0}
              >
                <Comparison current={pending} previous={previousPending} year={comparisonYear} />
              </SummaryMeasure>
            </dl>

            <section
              className="dashboard-costs"
              id="dashboard-costs"
              aria-labelledby="costs-heading"
            >
              <div className="dashboard-costs-title">
                <h3 id="costs-heading">Composição dos gastos</h3>
                <p>
                  Valores de {year}
                  {comparison ? ` e ${comparisonYear}` : ''}
                </p>
              </div>
              <dl>
                {costs.map(({ key, label }) => (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{money(summary.total[key])}</dd>
                    {comparison && (
                      <p>
                        {comparisonYear}: {money(comparison.total[key])}
                      </p>
                    )}
                  </div>
                ))}
              </dl>
            </section>

            <p className="dashboard-return-note">
              Devolvidos:{' '}
              <strong>
                {number(summary.total.markedReturned)} de {number(summary.total.count)}
              </strong>
              {comparison && (
                <>
                  {' '}
                  · {comparisonYear}:{' '}
                  <strong>
                    {number(comparison.total.markedReturned)} de {number(comparison.total.count)}
                  </strong>
                </>
              )}
              . Sem devolução considera a marcação do prontuário na tela da reunião.
            </p>

            {(summary.total.unpricedBaskets > 0 ||
              !!comparison?.total.unpricedBaskets ||
              summary.invalidDates > 0) && (
              <div className="dashboard-data-warning" role="status">
                <FiAlertCircle aria-hidden="true" />
                <p>
                  {(summary.total.unpricedBaskets > 0 || !!comparison?.total.unpricedBaskets) &&
                    'Há cestas sem uma reunião vinculada; seus valores não puderam ser incluídos nos gastos. '}
                  {summary.invalidDates > 0 &&
                    `${number(summary.invalidDates)} registro(s) com data inválida ficaram fora do histórico.`}
                </p>
              </div>
            )}

            <div className="dashboard-charts">
              <AnnualChart {...reports} />
              <AnnualChart {...reports} spending />
            </div>

            <section
              className="dashboard-extremes"
              aria-label="Meses com mais e menos atendimentos"
            >
              {extremes.map(({ label, months, icon }) => (
                <div key={label}>
                  {icon}
                  <div>
                    <h3>
                      {label} em {year}
                    </h3>
                    <p>
                      {months.length ? (
                        <>
                          <strong>{months.map((i) => MONTHS[i]).join(', ')}</strong>
                          <span>
                            {' '}
                            · {number(summary.months[months[0]].count)}{' '}
                            {summary.months[months[0]].count === 1 ? 'atendimento' : 'atendimentos'}
                            {months.length > 1 ? ' em cada mês' : ''}
                          </span>
                        </>
                      ) : (
                        'Sem atendimentos para identificar os meses.'
                      )}
                    </p>
                  </div>
                </div>
              ))}
              <p>
                Considera os meses já iniciados do período, inclusive meses sem atendimentos.
                {summary.lastDay !== new Date(year, summary.lastMonth + 1, 0).getDate()
                  ? ' O último mês está parcial.'
                  : ''}
              </p>
            </section>

            <HouseReport {...reports} />
            <MonthlyReport {...reports} />
          </>
        )}
      </div>
    </PageContainer>
  )
}
