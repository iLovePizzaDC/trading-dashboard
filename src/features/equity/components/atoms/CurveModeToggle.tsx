import { EQUITY_CURVE_MODES, type EquityCurveMode } from '@/features/equity/constants/equity';
import { ChartBarIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface ICurveModeToggle {
	curveMode: EquityCurveMode;
	setCurveMode: (mode: EquityCurveMode) => void;
}

const MODE_ICON = {
	zoom: MagnifyingGlassIcon,
	period: ChartBarIcon,
} as const;

function CurveModeToggle({ curveMode, setCurveMode }: ICurveModeToggle) {
	return (
		<div className='flex gap-1' role='group' aria-label='equity curve mode'>
			{EQUITY_CURVE_MODES.map((mode) => {
				const Icon = MODE_ICON[mode];
				const active = curveMode === mode;

				return (
					<button
						key={mode}
						type='button'
						aria-pressed={active}
						onClick={() => setCurveMode(mode)}
						className={`flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium transition cursor-pointer ${
							active ? 'bg-white/15 text-white' : 'text-white/35 hover:text-white/60'
						}`}
					>
						<Icon className='h-3 w-3' aria-hidden='true' />
						{mode}
					</button>
				);
			})}
		</div>
	);
}

export default CurveModeToggle;
