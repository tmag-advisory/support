import api from './axios';
import type { ApiResponse } from './types';

/**
 * Platform launch-discount state. `rate` is a fraction in [0, 1] and
 * `percentage` is the integer 0..100 display form.
 */
export interface LaunchDiscount {
	active: boolean;
	rate: number;
	percentage: number;
	label: string;
}

export const LAUNCH_DISCOUNT_FALLBACK: LaunchDiscount = {
	active: false,
	rate: 0,
	percentage: 0,
	label: ''
};

export async function getLaunchDiscount(): Promise<LaunchDiscount> {
	try {
		const { data } = await api.get<ApiResponse<LaunchDiscount>>('/platform/discount');
		return data.data ?? LAUNCH_DISCOUNT_FALLBACK;
	} catch {
		return LAUNCH_DISCOUNT_FALLBACK;
	}
}
