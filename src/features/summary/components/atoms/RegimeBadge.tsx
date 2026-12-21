import { REGIME_FALLBACK_STYLE, regimeColors } from '@/features/summary/constants/regime-badge';
import { regimeLabel } from '@/features/summary/utils/regime';
import { isRegime } from '@/shared/constants/regime';

interface IRegimeBadge {
	regime: string;
}

function RegimeBadge({ regime }: IRegimeBadge) {
	const colors = isRegime(regime) ? regimeColors[regime] : REGIME_FALLBACK_STYLE;

	return (
		<div
			className={`
			inline-flex items-center gap-2
			rounded-lg border px-3 py-1.5 my-1
			${colors.bg} ${colors.border} ${colors.glow}
		`}
		>
			<span className='relative flex h-1.5 w-1.5'>
				<span
					className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${colors.dot}`}
					data-testid='regime-ping'
				/>
				<span
					className={`relative inline-flex h-1.5 w-1.5 rounded-full ${colors.dot}`}
					data-testid='regime-dot'
				/>
			</span>

			<span
				className={`text-xs font-semibold uppercase tracking-wider ${colors.text}`}
				data-testid='regime-badge'
			>
				{regimeLabel(regime)}
			</span>
		</div>
	);
}

export default RegimeBadge;
