import { strategyFacts } from '@/features/summary/utils/strategy';
import Card from '@/shared/components/atoms/Card';
import type { RegimeEntry } from '@/shared/types/regime';

interface IStrategyCard {
	regimeEntry?: RegimeEntry | null;
}

function StrategyCard({ regimeEntry = null }: IStrategyCard) {
	const facts = strategyFacts(regimeEntry);

	return (
		<Card title='strategy' badge={<p className='text-xs text-white/30'>live rules</p>}>
			<div className='grid grid-cols-2 gap-3 md:grid-cols-3'>
				{facts.map((fact) => (
					<div key={fact.label} className='min-w-0'>
						<p className='text-[10px] uppercase tracking-wider text-white/30'>{fact.label}</p>
						<p className='mt-1 text-sm text-white/80'>{fact.value}</p>
						<p className='mt-0.5 text-[11px] text-white/30'>{fact.sub}</p>
					</div>
				))}
			</div>
		</Card>
	);
}

export default StrategyCard;
