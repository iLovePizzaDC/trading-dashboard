import BotNameRow from '@/features/header/components/molecules/BotNameRow';
import BotStatusGrid from '@/features/header/components/molecules/BotStatusGrid';
import BotStatusSkeleton from '@/features/header/components/molecules/BotStatusSkeleton';
import DownloadDropdown from '@/features/header/components/molecules/DownloadDropdown';
import { useBotStatus } from '@/features/header/hooks/useBotStatus';
import { useLastUpdated } from '@/features/header/hooks/useLastUpdated';
import type { StatusDotVariant } from '@/features/header/types/status-dot';
import { runsOnBerlinDay } from '@/features/header/utils/time-helper';
import { fetchLastRebalanceDate, fetchMarketStatus } from '@/shared/api/data';
import { useDataVersionContext } from '@/shared/context/DataVersionContext';
import { useFetch } from '@/shared/hooks/useFetch';
import { useState } from 'react';

function Header() {
	const {
		data: lastRebalance,
		loading: rebalanceLoading,
		error: rebalanceError,
	} = useFetch(fetchLastRebalanceDate);
	const {
		data: marketStatus,
		loading: marketLoading,
		error: marketError,
	} = useFetch(fetchMarketStatus);
	const lastUpdated = useLastUpdated();
	const dataVersion = useDataVersionContext();

	const loading = rebalanceLoading || marketLoading;
	const error = rebalanceError || marketError;
	const status = useBotStatus(lastRebalance ?? null, marketStatus, dataVersion);

	const [expanded, setExpanded] = useState(false);

	const dotVariant: StatusDotVariant = (() => {
		if (!lastRebalance && !loading) return 'inactive';
		if (loading || error) return 'weekend';
		if (status?.isRunning) return 'running';
		if (status?.ranToday || (status && runsOnBerlinDay())) return 'active';
		return 'weekend';
	})();

	return (
		<div className='flex flex-col gap-3 md:flex-row md:items-start md:justify-between'>
			<div className='flex flex-col'>
				<BotNameRow
					dotVariant={dotVariant}
					expanded={expanded}
					onClick={() => setExpanded((v) => !v)}
				/>

				<div
					className={`
						grid transition-all duration-300 ease-in-out
						${expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}
					`}
				>
					<div className='overflow-hidden'>
						{loading && <BotStatusSkeleton />}

						{error && !loading && (
							<p className='pt-3 text-xs tracking-wider text-red-400/40'>status unavailable</p>
						)}

						{status && marketStatus && !loading && !error && (
							<BotStatusGrid
								visible={expanded}
								nextOpen={marketStatus.next_open ?? null}
								nextClose={marketStatus.next_close ?? null}
								lastUpdated={lastUpdated ?? undefined}
								{...status}
							/>
						)}
					</div>
				</div>
			</div>

			<div className='self-end md:self-auto'>
				<DownloadDropdown />
			</div>
		</div>
	);
}

export default Header;
