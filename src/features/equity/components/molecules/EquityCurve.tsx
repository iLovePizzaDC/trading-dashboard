import CurveModeToggle from '@/features/equity/components/atoms/CurveModeToggle';
import EquityTooltip from '@/features/equity/components/atoms/EquityTooltip';
import type { EquityPoint } from '@/shared/types/equity';

import DepositLabel from '@/features/equity/components/atoms/DepositLabel';
import { useEquityChartData } from '@/features/equity/hooks/useEquityChartData';
import { useEquitySettings } from '@/features/equity/hooks/useEquitySettings';
import Card from '@/shared/components/atoms/Card';
import DateRangeFilter from '@/shared/components/atoms/DateRangeFilter';
import type { Deposit } from '@/shared/types/deposits';
import type { Trade } from '@/shared/types/trades';
import { usd } from '@/shared/utils/currency';
import {
	Area,
	AreaChart,
	CartesianGrid,
	Line,
	ReferenceLine,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';

interface IEquityCurve {
	data: EquityPoint[];
	deposits: Deposit[];
	trades: Trade[];
}

function EquityCurve({ data, deposits, trades }: IEquityCurve) {
	const {
		showSpy,
		setShowSpy,
		relative,
		setRelative,
		curveMode,
		setCurveMode,
		hoveredValue,
		setHoveredValue,
		range,
		setRange,
	} = useEquitySettings(data);
	const { chartData, tradeIndexes } = useEquityChartData(data, trades, relative, curveMode, range);

	const unfilteredStartValue = data[0]?.equity ?? 0;
	const unfilteredSpyStartValue = data.find((d) => d.spy != null)?.spy ?? 0;
	const filteredStartValue = chartData[0]?.equity ?? 0;
	const currentValue = chartData[chartData.length - 1]?.equity ?? 0;

	const displayValue = hoveredValue ?? currentValue;
	const hasChartData = chartData.length > 0;
	const isPos = hasChartData && currentValue >= filteredStartValue;
	const color = isPos ? '#4ade80' : '#f87171';
	const badgeLabel = !hasChartData
		? 'n/a'
		: relative
			? `${(displayValue - 100).toFixed(2)}%`
			: usd(displayValue);

	return (
		<Card
			title='equity curve'
			badge={
				<button
					onClick={() => setRelative((prev) => !prev)}
					className={`text-sm font-medium ${isPos ? 'text-green-400' : 'text-red-400'} cursor-pointer transition-all`}
				>
					{badgeLabel}
				</button>
			}
		>
			<div className='mb-3 flex flex-col gap-2'>
				<div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
					<DateRangeFilter range={range} setRange={setRange} />

					<div className='flex items-center justify-between gap-4 text-xs sm:justify-end'>
						<span className='flex items-center gap-1 text-white/60'>
							<span
								className={`h-2 w-2 rounded-full ${isPos ? 'bg-green-400' : 'bg-red-400'}`}
								data-testid='bot-indicator'
							/>
							Bot
						</span>

						<button
							onClick={() => setShowSpy((prev) => !prev)}
							className={`flex items-center gap-1 transition cursor-pointer ${
								showSpy ? 'text-white/60' : 'text-white/25'
							}`}
						>
							<span
								className={`h-2 w-2 rounded-full border ${
									showSpy ? 'border-white/50 bg-transparent' : 'border-white/20 bg-transparent'
								}`}
								style={
									showSpy
										? {
												background:
													'repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0px,rgba(255,255,255,.5) 3px,transparent 3px,transparent 6px)',
											}
										: {}
								}
							/>
							SPY
						</button>

						<span className='flex items-center gap-1 text-white/30'>
							<span className='inline-block h-3 w-px border-l border-dashed border-white/30' />
							trades
						</span>

						<button
							onClick={() => setRelative((prev) => !prev)}
							className='text-white/40 hover:text-white/70 transition cursor-pointer'
						>
							{relative ? '% return' : '$ value'}
						</button>
					</div>
				</div>

				<CurveModeToggle curveMode={curveMode} setCurveMode={setCurveMode} />
			</div>

			<ResponsiveContainer width='100%' height={240}>
				<AreaChart data={chartData} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
					<defs>
						<linearGradient id='equityGradient' x1='0' y1='0' x2='0' y2='1'>
							<stop offset='5%' stopColor={color} stopOpacity={0.15} />
							<stop offset='95%' stopColor={color} stopOpacity={0} />
						</linearGradient>
					</defs>

					<CartesianGrid strokeDasharray='3 3' stroke='rgba(255,255,255,0.05)' vertical={false} />

					<XAxis dataKey='date' hide />

					<YAxis tick={false} axisLine={false} width={0} domain={['dataMin', 'dataMax']} />

					<ReferenceLine
						y={relative ? 100 : unfilteredStartValue}
						stroke='rgba(255,255,255,0.15)'
						strokeDasharray='4 4'
					/>

					{tradeIndexes.map((i) => (
						<ReferenceLine
							key={i}
							x={chartData[i]?.date}
							stroke='rgba(255,255,255,0.1)'
							strokeDasharray='2 4'
							strokeWidth={1}
						/>
					))}

					{deposits.map((d) => (
						<ReferenceLine
							key={d.date}
							x={d.date}
							stroke='rgba(168,85,247,0.4)'
							strokeDasharray='3 3'
							label={<DepositLabel value={`+${usd(d.amount)}`} />}
						/>
					))}

					<Tooltip
						content={
							<EquityTooltip
								positive={isPos}
								showSpy={showSpy}
								relative={relative}
								startValue={unfilteredStartValue}
								spyStartValue={unfilteredSpyStartValue}
								onHover={setHoveredValue}
							/>
						}
					/>

					<Area
						type='monotone'
						dataKey='equity'
						stroke={color}
						strokeWidth={1.5}
						fill='url(#equityGradient)'
						dot={false}
						activeDot={{
							r: 5,
							fill: color,
							strokeWidth: 2,
							stroke: 'rgba(255,255,255,0.3)',
							filter: `drop-shadow(0 0 8px ${color}66)`,
						}}
					/>

					{showSpy && (
						<Line
							type='monotone'
							dataKey='spy'
							stroke='rgba(255,255,255,0.5)'
							strokeWidth={1.2}
							dot={false}
							strokeDasharray='5 5'
							isAnimationActive={false}
						/>
					)}
				</AreaChart>
			</ResponsiveContainer>
		</Card>
	);
}

export default EquityCurve;
