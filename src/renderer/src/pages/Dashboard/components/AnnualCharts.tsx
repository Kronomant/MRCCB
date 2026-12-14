import { useRef } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { Chart, type ChartOptions } from 'chart.js'
import { FiDownload } from 'react-icons/fi'
import { useColorModeValue } from '../../../shared/components/ui/color-mode'
import { expense, MONTHS, type YearSummary } from '../dashboardData'
import { money } from '../reportFormat'
import '../chartConfig'

interface Props {
  summary: YearSummary
  comparison?: YearSummary
  year: number
  comparisonYear?: number
  spending?: boolean
}

export function AnnualChart({
  summary,
  comparison,
  year,
  comparisonYear,
  spending = false
}: Props): JSX.Element {
  const ref = useRef<Chart<'bar'> | Chart<'line'> | null>(null)
  const ink = useColorModeValue('#51545b', '#c2c5cb')
  const grid = useColorModeValue('#e9ebee', '#35383e')
  const primary = useColorModeValue('#2463a6', '#7ab8f5')
  const secondary = useColorModeValue('#6e7785', '#c4c9d1')
  const datasets = [
    { report: summary, year, color: primary },
    ...(comparison ? [{ report: comparison, year: comparisonYear!, color: secondary }] : [])
  ].map(({ report, year: datasetYear, color }, index) => ({
    label: String(datasetYear),
    data: report.months.map((month, i) =>
      i > report.lastMonth ? null : spending ? expense(month) : month.count
    ),
    borderColor: color,
    backgroundColor: spending ? color : 'transparent',
    borderWidth: spending ? 0 : 2.5,
    borderDash: index ? [6, 5] : [],
    pointRadius: 3,
    pointHoverRadius: 5,
    tension: 0.2,
    borderRadius: 3,
    maxBarThickness: 26
  }))
  const options: ChartOptions<'bar' | 'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: ink, usePointStyle: true, padding: 20, font: { size: 12 } }
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${spending ? money(context.parsed.y ?? 0) : `${context.parsed.y} atendimentos`}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: ink, maxRotation: 0, autoSkip: true, font: { size: 11 } }
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: grid },
        ticks: {
          color: ink,
          precision: 0,
          callback: (value) =>
            spending
              ? Number(value).toLocaleString('pt-BR', {
                  notation: 'compact',
                  style: 'currency',
                  currency: 'BRL',
                  maximumFractionDigits: 1
                })
              : value
        }
      }
    }
  }
  const title = spending ? 'Gastos mês a mês' : 'Atendimentos mês a mês'
  const download = (): void => {
    if (!ref.current) return
    const link = document.createElement('a')
    link.download = `${spending ? 'gastos' : 'atendimentos'}-${year}.png`
    link.href = ref.current.toBase64Image()
    link.click()
  }
  const data = { labels: MONTHS.map((m) => m.slice(0, 3)), datasets }
  return (
    <section
      className="dashboard-chart"
      aria-label={title}
      id={spending ? 'dashboard-gastos-chart' : 'dashboard-historico-chart'}
    >
      <div className="dashboard-section-heading">
        <div>
          <h2>{title}</h2>
          <p>
            {spending
              ? 'Espécie, cartão, cestas e roupas somados.'
              : 'Janeiro a dezembro, no período selecionado.'}
          </p>
        </div>
        <button
          type="button"
          className="dashboard-icon-button"
          onClick={download}
          aria-label={`Baixar gráfico de ${spending ? 'gastos' : 'atendimentos'} em PNG`}
          title="Baixar PNG"
        >
          <FiDownload aria-hidden="true" />
        </button>
      </div>
      <div className="dashboard-chart-canvas">
        {spending ? (
          <Bar
            ref={(chart) => {
              ref.current = chart ?? null
            }}
            options={options as ChartOptions<'bar'>}
            data={data}
            role="img"
            aria-label={`${title}. Os valores estão disponíveis na tabela Detalhamento mensal.`}
          />
        ) : (
          <Line
            ref={(chart) => {
              ref.current = chart ?? null
            }}
            options={options as ChartOptions<'line'>}
            data={data}
            role="img"
            aria-label={`${title}. Os valores estão disponíveis na tabela Detalhamento mensal.`}
          />
        )}
      </div>
    </section>
  )
}
